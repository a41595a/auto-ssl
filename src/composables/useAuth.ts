import { ref, computed, onMounted, onUnmounted } from "vue";
import {
  checkLogin,
  getCurrentUser,
  signInWithPassword,
  signOut,
  onAuthStateChange,
} from "../utils/cloudbase";

// 全局认证状态
const isAuthenticated = ref(false);
const isLoading = ref(true);
const currentUser = ref<any | null>(null);
const unsubscribe = ref<(() => void) | null>(null);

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
      }
    } catch (error) {
      console.error("初始化认证失败:", error);
    } finally {
      isLoading.value = false;
    }
  }

  // 登录
  async function login(
    username: string,
    password: string,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const { data, error } = await signInWithPassword(username, password);
      if (error) {
        return { success: false, error: error.message || "登录失败" };
      }
      isAuthenticated.value = true;
      currentUser.value = data.user;
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || "登录失败" };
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
    userDisplayName,
    userAvatar,
    initAuth,
    login,
    logout,
  };
}

// 创建只读引用
function readonly<T>(refValue: ReturnType<typeof ref<T>>) {
  return computed(() => refValue.value);
}
