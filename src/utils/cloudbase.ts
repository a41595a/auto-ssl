import cloudbase from "@cloudbase/js-sdk";

const envId = "ssl-4gb0otxc7e7e53d9";
const region = "ap-shanghai";
const publishableKey =
  "eyJhbGciOiJSUzI1NiIsImtpZCI6IjlkMWRjMzFlLWI0ZDAtNDQ4Yi1hNzZmLWIwY2M2M2Q4MTQ5OCJ9.eyJpc3MiOiJodHRwczovL3NzbC00Z2Iwb3R4YzdlN2U1M2Q5LmFwLXNoYW5naGFpLnRjYi1hcGkudGVuY2VudGNsb3VkYXBpLmNvbSIsInN1YiI6ImFub24iLCJhdWQiOiJzc2wtNGdiMG90eGM3ZTdlNTNkOSIsImV4cCI6NDA3Mzk1NzY1NiwiaWF0IjoxNzcwMjc0NDU2LCJub25jZSI6Img3cU94aEZyU1BLMkRxQ3JobEVxb2ciLCJhdF9oYXNoIjoiaDdxT3hoRnJTUEsyRHFDcmhsRXFvZyIsIm5hbWUiOiJBbm9ueW1vdXMiLCJzY29wZSI6ImFub255bW91cyIsInByb2plY3RfaWQiOiJzc2wtNGdiMG90eGM3ZTdlNTNkOSIsIm1ldGEiOnsicGxhdGZvcm0iOiJQdWJsaXNoYWJsZUtleSJ9LCJ1c2VyX3R5cGUiOiIiLCJjbGllbnRfdHlwZSI6ImNsaWVudF91c2VyIiwiaXNfc3lzdGVtX2FkbWluIjpmYWxzZX0.R7P_7GbPnz03BNcqTAzKT1Y5S51r4qchdFaWJbYP2aj0zXxUT0pVCNsjcN3X0IkTPS6_qRQ8mGP4Tyr_EfBoUiOXf1eFkjUhPx5NjObCcMZOLp0kaJYtFcB2Hjj7iPDTT2NxIBQVMtkO6uXWYfgimipRsVjMuv36el6LfofConXf7aJTDKZ_enhPxrp1R680JXOpdoU0OjUjKWUgk9GUHhiig8UQooPEIvY2XMduF2ye3m1RT7lgppTPZAx8bhljRumbvaPRFxNLTD5sivvA-K4_jKAfq-ZHESS8SVeMopifMGxWgqj6BV8HnAkDKGj0998WLdrn6ZkR_n1bArJsfg";

// 初始化 CloudBase
const app = cloudbase.init({
  env: envId,
  region: region,
  accessKey: publishableKey,
});

export const auth = app.auth;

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
