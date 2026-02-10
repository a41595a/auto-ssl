import { ref, computed, onMounted, onUnmounted } from "vue";
import {
  checkLogin,
  getCurrentUser,
  signInWithPassword,
  signUpWithPassword,
  verifySignUp,
  resendVerificationCode,
  signOut,
  onAuthStateChange,
  db,
  callFunction,
} from "../utils/cloudbase";

// 全局认证状态
const isAuthenticated = ref(false);
const isLoading = ref(true);
const currentUser = ref<any | null>(null);
const unsubscribe = ref<(() => void) | null>(null);

// 注册验证状态
const pendingVerify = ref<{ email: string; password: string; verifyFn: Function } | null>(null);

export function useAuth() {
  // 初始化认证状态
  async function initAuth() {
    isLoading.value = true;
    try {
      const loggedIn = await checkLogin();
      isAuthenticated.value = loggedIn;
      if (loggedIn) {
        const user = await getCurrentUser();
        currentUser.value = user;
        // 登录后获取当前用户信息（包含VIP状态检查）
        await getCurrentUserInfo();
      }
    } catch (error) {
      console.error("初始化认证失败:", error);
    } finally {
      isLoading.value = false;
    }
  }

  // 获取当前用户信息（包含VIP状态检查）
  async function getCurrentUserInfo(): Promise<void> {
    try {
      const result = await callFunction("getCurrentUser", {});
      console.log("获取当前用户结果:", result);

      if (result.result && result.result.code === 0) {
        const data = result.result.data;
        // 同步用户权益信息到当前用户
        if (currentUser.value && data.user) {
          currentUser.value.rights = data.user.rights;
          currentUser.value._id = data.user._id;
          console.log("用户 _id:", data.user._id);
          console.log("用户权益信息已同步:", data.user);
        }
      }
    } catch (error) {
      console.error("获取当前用户信息失败:", error);
    }
  }

  // 登录（支持用户名或邮箱）
  async function login(
    usernameOrEmail: string,
    password: string,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const { data, error } = await signInWithPassword(usernameOrEmail, password);
      if (error) {
        return { success: false, error: error.message || "登录失败" };
      }
      isAuthenticated.value = true;
      currentUser.value = data.user;
      // 登录后获取当前用户信息（包含VIP状态检查）
      await getCurrentUserInfo();
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || "登录失败" };
    }
  }

  // 注册第一步：发送验证码
  async function register(
    email: string,
    password: string,
  ): Promise<{ success: boolean; requireVerify?: boolean; error?: string }> {
    try {
      const { data, error } = await signUpWithPassword(email, password);
      if (error) {
        return { success: false, error: error.message || "注册失败" };
      }

      // 需要验证码验证
      if (data?.requireVerify) {
        pendingVerify.value = {
          email: data.email,
          password: data.password,
          verifyFn: data.verify,
        };
        return { success: true, requireVerify: true };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || "注册失败" };
    }
  }

  // 注册第二步：验证验证码
  async function verifyRegistration(
    code: string,
  ): Promise<{ success: boolean; error?: string; userExists?: boolean }> {
    try {
      if (!pendingVerify.value) {
        return { success: false, error: "请先完成注册第一步" };
      }

      // 如果没有验证函数（可能是已注册用户），提示用户已存在
      if (!pendingVerify.value.verifyFn) {
        return { 
          success: false, 
          error: "该邮箱已被注册，请直接登录", 
          userExists: true 
        };
      }

      const { data, error } = await verifySignUp(pendingVerify.value.verifyFn, code);
      
      if (error) {
        const errorMsg = (error.message || "").toLowerCase();
        // 检查是否是用户已存在的错误
        if (errorMsg.includes("已存在") || 
            errorMsg.includes("exists") ||
            errorMsg.includes("already")) {
          return { 
            success: false, 
            error: "该邮箱已被注册，请直接登录", 
            userExists: true 
          };
        }
        return { success: false, error: error.message || "验证码错误" };
      }

      if (data?.user) {
        isAuthenticated.value = true;
        currentUser.value = data.user;
        await createUserRecord(data.user, pendingVerify.value.email);
        pendingVerify.value = null;
        return { success: true };
      }

      return { success: false, error: "验证失败" };
    } catch (error: any) {
      const errorMsg = (error.message || "").toLowerCase();
      if (errorMsg.includes("已存在") || 
          errorMsg.includes("exists") ||
          errorMsg.includes("already")) {
        return { 
          success: false, 
          error: "该邮箱已被注册，请直接登录", 
          userExists: true 
        };
      }
      return { success: false, error: error.message || "验证失败" };
    }
  }

  // 重新发送验证码
  async function resendCode(): Promise<{ success: boolean; error?: string }> {
    if (!pendingVerify.value) {
      return { success: false, error: "请先完成注册第一步" };
    }

    try {
      const { data, error } = await resendVerificationCode(
        pendingVerify.value.email,
        pendingVerify.value.password
      );
      
      if (error) {
        return { success: false, error: error.message || "发送失败" };
      }

      // 更新验证函数
      if (data?.requireVerify) {
        pendingVerify.value.verifyFn = data.verify;
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || "发送失败" };
    }
  }

  // 创建用户记录到数据库
  async function createUserRecord(user: any, email: string) {
    try {
      const userId = user.id || user._id || user.uuid;
      if (!userId) {
        console.warn("无法获取用户ID，跳过创建用户记录");
        return;
      }

      // 从 vip-benefit 集合查询 vipType=0 的权益配置（普通用户）
      let userRights = {
        rightName: "普通用户",
        domainNum: 0, // 默认域名数量
        expireTime: new Date(), // 新用户注册到期时间默认为当前时间
        vipType: 0,
      };

      try {
        const benefitCollection = db.collection("vip-benefit");
        // 查询 vipType=0 的权益配置
        const { data: benefitData } = await benefitCollection
          .where({
            vipType: 0,
          })
          .limit(1)
          .get();

        if (benefitData && benefitData.length > 0) {
          const benefit = benefitData[0];
          console.log("找到 vipType=0 的权益配置:", benefit);
          userRights = {
            rightName: benefit.name || benefit.rightName || "普通用户",
            domainNum: benefit.domainNum || benefit.domainLimit || 0,
            expireTime: new Date(), // 新用户到期时间默认为当前时间
            vipType: benefit.vipType || 0,
          };
        } else {
          console.log("未找到 vipType=0 的权益配置，使用默认值");
        }
      } catch (benefitError) {
        console.error("查询 vip-benefit 权益配置失败:", benefitError);
        // 使用默认值继续
      }

      // 创建用户记录，包含权益对象（不再单独存储 vipType 和 vipExpireTime）
      const userCollection = db.collection("user");
      await userCollection.add({
        userId: userId,
        username: email.split('@')[0], // 使用邮箱前缀作为用户名
        email: email,
        registerTime: new Date(),
        // 用户当前权益对象（包含 rightName, domainNum, expireTime, vipType）
        rights: userRights,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log("用户记录创建成功，权益:", userRights);
    } catch (dbError) {
      console.error("创建用户记录失败:", dbError);
    }
  }

  // 退出登录
  async function logout(): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await signOut();

      if (error) {
        return { success: false, error: error.message || "退出失败" };
      }

      // 更新本地状态
      isAuthenticated.value = false;
      currentUser.value = null;

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || "退出失败" };
    }
  }

  // 监听认证状态变化
  function startAuthListener() {
    if (unsubscribe.value) return;
    const result = onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        isAuthenticated.value = false;
        currentUser.value = null;
      } else if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
        isAuthenticated.value = !!session;
        if (session) {
          getCurrentUser().then((user) => {
            currentUser.value = user;
          });
        }
      }
    }) as any;
    unsubscribe.value = result?.data?.subscription?.unsubscribe || result;
  }

  // 停止监听
  function stopAuthListener() {
    if (unsubscribe.value) {
      unsubscribe.value();
      unsubscribe.value = null;
    }
  }

  // 用户显示名称
  const userDisplayName = computed(() => {
    if (!currentUser.value) return "未登录";
    return (
      currentUser.value.user_metadata?.nickName ||
      currentUser.value.user_metadata?.username ||
      currentUser.value.email ||
      currentUser.value.phone ||
      "用户"
    );
  });

  // 用户头像
  const userAvatar = computed(() => {
    return currentUser.value?.user_metadata?.avatarUrl || null;
  });

  onMounted(() => {
    startAuthListener();
  });

  onUnmounted(() => {
    stopAuthListener();
  });

  return {
    isAuthenticated: readonly(isAuthenticated),
    isLoading: readonly(isLoading),
    currentUser: readonly(currentUser),
    pendingVerify: readonly(pendingVerify),
    userDisplayName,
    userAvatar,
    initAuth,
    login,
    register,
    verifyRegistration,
    resendCode,
    logout,
    getCurrentUserInfo,
  };
}

// 创建只读引用
function readonly<T>(refValue: ReturnType<typeof ref<T>>) {
  return computed(() => refValue.value);
}
