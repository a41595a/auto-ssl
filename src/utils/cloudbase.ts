import cloudbase from "@cloudbase/js-sdk";

const envId = "test-4guwai4f6eec0cef";
const region = "ap-shanghai";
const publishableKey =
  "eyJhbGciOiJSUzI1NiIsImtpZCI6IjlkMWRjMzFlLWI0ZDAtNDQ4Yi1hNzZmLWIwY2M2M2Q4MTQ5OCJ9.eyJpc3MiOiJodHRwczovL3Rlc3QtNGd1d2FpNGY2ZWVjMGNlZi5hcC1zaGFuZ2hhaS50Y2ItYXBpLnRlbmNlbnRjbG91ZGFwaS5jb20iLCJzdWIiOiJhbm9uIiwiYXVkIjoidGVzdC00Z3V3YWk0ZjZlZWMwY2VmIiwiZXhwIjo0MDczNzg3ODkzLCJpYXQiOjE3NzAxMDQ2OTMsIm5vbmNlIjoiQlN2M0ZaVzZRdHFQa1l6TU52SF9vdyIsImF0X2hhc2giOiJCU3YzRlpXNlF0cVBrWXpNTnZIX293IiwibmFtZSI6IkFub255bW91cyIsInNjb3BlIjoiYW5vbnltb3VzIiwicHJvamVjdF9pZCI6InRlc3QtNGd1d2FpNGY2ZWVjMGNlZiIsInVzZXJfdHlwZSI6IiIsImNsaWVudF90eXBlIjoiY2xpZW50X3VzZXIiLCJpc19zeXN0ZW1fYWRtaW4iOmZhbHNlfQ.X8v7Ajkpnf43TaJfTqX5hmrimYwbyj5e6yHR5VxQcAxswS3ma4dhtUnDTRm2ph4r9tcCLYIpQ1Ne69kLTniwindqwhjjmrIgMVg344wH3xKcJw-sHDt98XRpVbSzc2TaYqEOFqfi3O-BwXNaFdq-TQnDfrlMU0l3_ShB4Fykj_HWRPJWFaf712zFYdWeL8XO2_r1W1tLq-ijonPfpspUtihWjASMYE1z8dFZyqpKJcLT_KCN6mY_2msOd4IkOim_l_0hsnDse7OHr-n2N8J5Ha68xzF7VF6BSZY2MRDSP4GCrNjSF2dfymBwU6DHITXyc_VtLWRaIgvATEkAuF-Mfg";

// 初始化 CloudBase
const app = cloudbase.init({
  env: envId,
  region: region,
  accessKey: publishableKey,
  persistence: 'local', // 允许在本地开发环境使用
});

export const appInstance = app;
export const auth = app.auth;
export const db = app.database();

// 检查登录状态
export async function checkLogin(): Promise<boolean> {
  try {
    const { data, error } = await auth.getUser();
    if (error) {
      console.log("未登录或登录已过期");
      return false;
    }

    // 检查用户是否存在
    const user = data.user;
    if (!user) {
      console.log("未找到用户");
      return false;
    }

    // 检查是否是匿名用户
    const isAnonymous = user.is_anonymous === true || !user.email && !user.phone && !user.user_metadata?.username;
    if (isAnonymous) {
      console.log("检测到匿名用户，视为未登录");
      return false;
    }

    console.log("检测到有效登录用户:", user.email || user.phone || user.user_metadata?.username);
    return true;
  } catch (error) {
    console.error("检查登录状态失败:", error);
    return false;
  }
}

// 获取当前用户
export async function getCurrentUser() {
  try {
    const { data, error } = await auth.getUser();
    if (error) {
      console.error("获取用户信息失败:", error);
      return null;
    }
    return data.user;
  } catch (error) {
    console.error("获取用户信息失败:", error);
    return null;
  }
}

// 使用用户名和密码登录
export async function signInWithPassword(username: string, password: string) {
  const { data, error } = await auth.signInWithPassword({
    username,
    password,
  });
  return { data, error };
}

// 使用邮箱和密码注册
export async function signUpWithPassword(email: string, password: string) {
  try {
    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return {
        data: null,
        error: new Error("请输入有效的邮箱地址"),
      };
    }

    // 调用 signUp
    console.log("[注册] 调用 signUp:", email);
    const result = await auth.signUp({
      email: email,
      password: password,
    });
    console.log("[注册] signUp 返回:", JSON.stringify(result, null, 2));

    // 检查是否有错误
    let errorObj = null;
    if (result && typeof result === 'object') {
      if ('error' in result && result.error) {
        errorObj = result.error;
      } else if (result.data && 'error' in result.data && result.data.error) {
        errorObj = result.data.error;
      }
    }

    if (errorObj) {
      const errorMsg = ((errorObj as any).message || "").toLowerCase();
      console.log("[注册] signUp 返回错误:", errorMsg);
      if (errorMsg.includes("已存在") || 
          errorMsg.includes("exists") ||
          errorMsg.includes("duplicate") ||
          errorMsg.includes("already") ||
          errorMsg.includes("用户") ||
          errorMsg.includes("registered")) {
        return {
          data: null,
          error: new Error("该邮箱已被注册，请直接登录"),
        };
      }
      return { data: null, error: errorObj };
    }

    // 提取验证函数
    const resultAny = result as any;
    const verifyFn = resultAny.data?.verifyOtp || resultAny.verify;
    
    // 无论是否有验证函数，都返回需要验证
    // 如果没有验证函数（可能是已注册用户），在验证阶段会失败
    console.log("[注册] 进入验证码验证阶段，有验证函数:", !!verifyFn);
    
    return {
      data: {
        requireVerify: true,
        verify: verifyFn,
        email: email,
        password: password, // 保存密码用于重新发送验证码
      },
      error: null,
    };
  } catch (error: any) {
    console.error("[注册] 过程出错:", error);
    const errorMsg = (error.message || "").toLowerCase();
    if (errorMsg.includes("已存在") || 
        errorMsg.includes("exists") ||
        errorMsg.includes("duplicate") ||
        errorMsg.includes("already")) {
      return {
        data: null,
        error: new Error("该邮箱已被注册，请直接登录"),
      };
    }
    return { data: null, error };
  }
}

// 重新发送验证码
export async function resendVerificationCode(email: string, password: string) {
  console.log("[重发] 重新调用 signUp:", email);
  return signUpWithPassword(email, password);
}

// 验证注册验证码
export async function verifySignUp(verifyFn: Function, code: string) {
  try {
    console.log("[验证] 开始验证验证码");
    const { data, error } = await verifyFn({ token: code });
    if (error) {
      console.log("[验证] 验证失败:", error.message);
      return { data: null, error };
    }
    console.log("[验证] 验证成功");
    return { data: { user: data?.user }, error: null };
  } catch (error: any) {
    console.error("[验证] 验证异常:", error);
    return { data: null, error };
  }
}

// 退出登录
export async function signOut() {
  try {
    // 调用 CloudBase 退出登录
    const result = await auth.signOut();

    // 清除本地存储
    localStorage.clear();
    sessionStorage.clear();

    // CloudBase SDK 可能返回不同的结构
    if (result && typeof result === 'object') {
      // 如果 result 中有 error，返回它
      if ('error' in result && result.error) {
        return { error: result.error };
      }
    }

    console.log("退出登录成功，已清除本地存储");
    return { error: null };
  } catch (error: any) {
    console.error("退出登录失败:", error);
    // 即使退出失败，也清除本地存储
    localStorage.clear();
    sessionStorage.clear();
    return { error };
  }
}

// 监听登录状态变化
export function onAuthStateChange(
  callback: (event: string, session: any) => void,
) {
  return auth.onAuthStateChange(callback);
}

// 调用云函数
export async function callFunction(name: string, data: any = {}) {
  try {
    const result = await app.callFunction({
      name,
      data,
    });
    return result;
  } catch (error) {
    console.error(`调用云函数 ${name} 失败:`, error);
    throw error;
  }
}
