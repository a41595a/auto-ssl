<template>
  <div class="flex min-h-screen bg-[#fafafa]">
    <!-- 左侧品牌区域 -->
    <div
      class="hidden flex-col justify-between bg-[#1a1a1a] p-12 lg:flex lg:w-1/2"
    >
      <div>
        <h1 class="text-3xl font-bold tracking-tight text-white">
          管理后台
        </h1>
        <p class="mt-4 text-lg text-gray-400">
          安全、高效的数据管理平台
        </p>
      </div>
      <div class="text-sm text-gray-500">
        <p>基于 CloudBase 构建</p>
      </div>
    </div>

    <!-- 右侧登录表单 -->
    <div class="flex w-full items-center justify-center p-8 lg:w-1/2">
      <div class="w-full max-w-md">
        <!-- 移动端品牌显示 -->
        <div class="mb-8 lg:hidden">
          <h1 class="text-2xl font-bold text-[#1a1a1a]">管理后台</h1>
          <p class="mt-2 text-sm text-gray-500">
            安全、高效的数据管理平台
          </p>
        </div>

        <div class="rounded-lg border border-[#e5e5e5] bg-white p-8 shadow-sm">
          <h2 class="mb-6 text-2xl font-semibold text-[#1a1a1a]">
            欢迎回来
          </h2>

          <form @submit.prevent="handleLogin">
            <!-- 用户名输入 -->
            <div class="mb-4">
              <label
                for="username"
                class="mb-2 block text-sm font-medium text-[#1a1a1a]"
              >
                用户名
              </label>
              <div class="relative">
                <div
                  class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
                >
                  <svg
                    class="h-5 w-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <input
                  id="username"
                  v-model="form.username"
                  type="text"
                  required
                  class="block w-full rounded-lg border border-[#e5e5e5] bg-white py-3 pl-10 pr-3 text-[#1a1a1a] placeholder-gray-400 focus:border-[#2563eb] focus:outline-none focus:ring-1 focus:ring-[#2563eb]"
                  placeholder="请输入用户名"
                />
              </div>
            </div>

            <!-- 密码输入 -->
            <div class="mb-6">
              <label
                for="password"
                class="mb-2 block text-sm font-medium text-[#1a1a1a]"
              >
                密码
              </label>
              <div class="relative">
                <div
                  class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
                >
                  <svg
                    class="h-5 w-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <input
                  id="password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  class="block w-full rounded-lg border border-[#e5e5e5] bg-white py-3 pl-10 pr-10 text-[#1a1a1a] placeholder-gray-400 focus:border-[#2563eb] focus:outline-none focus:ring-1 focus:ring-[#2563eb]"
                  placeholder="请输入密码"
                />
                <button
                  type="button"
                  class="absolute inset-y-0 right-0 flex items-center pr-3"
                  @click="showPassword = !showPassword"
                >
                  <svg
                    v-if="showPassword"
                    class="h-5 w-5 text-gray-400 hover:text-gray-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  <svg
                    v-else
                    class="h-5 w-5 text-gray-400 hover:text-gray-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <!-- 错误提示 -->
            <div
              v-if="errorMessage"
              class="mb-4 rounded-lg bg-red-50 p-3 text-sm text-[#dc2626]"
            >
              <div class="flex items-center">
                <svg
                  class="mr-2 h-4 w-4 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {{ errorMessage }}
              </div>
            </div>

            <!-- 登录按钮 -->
            <button
              type="submit"
              :disabled="isSubmitting"
              class="flex w-full items-center justify-center rounded-lg bg-[#2563eb] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                v-if="isSubmitting"
                class="mr-2 h-4 w-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              {{ isSubmitting ? "登录中..." : "登录" }}
            </button>
          </form>

          <!-- 提示信息 -->
          <div class="mt-6 text-center text-xs text-gray-500">
            <p>首次使用？请联系管理员创建账号</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "../composables/useAuth";

const router = useRouter();
const { login } = useAuth();

const form = reactive({
  username: "",
  password: "",
});

const showPassword = ref(false);
const isSubmitting = ref(false);
const errorMessage = ref("");

async function handleLogin() {
  errorMessage.value = "";
  isSubmitting.value = true;

  try {
    const result = await login(form.username, form.password);
    if (result.success) {
      router.push("/templates");
    } else {
      errorMessage.value = result.error || "登录失败，请检查用户名和密码";
    }
  } catch (error: any) {
    errorMessage.value = error.message || "登录失败，请稍后重试";
  } finally {
    isSubmitting.value = false;
  }
}
</script>
