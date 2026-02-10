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

    <!-- 右侧表单 -->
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
          <!-- 标题和切换 -->
          <div class="mb-6">
            <h2 class="text-2xl font-semibold text-[#1a1a1a]">
              {{ isRegister ? "创建账号" : "欢迎回来" }}
            </h2>
            <p class="mt-2 text-sm text-gray-500">
              {{ isRegister ? "已有账号？" : "还没有账号？" }}
              <button
                type="button"
                class="font-medium text-[#2563eb] hover:text-blue-700"
                @click="toggleMode"
              >
                {{ isRegister ? "立即登录" : "立即注册" }}
              </button>
            </p>
          </div>

          <form @submit.prevent="handleSubmit">
            <!-- 用户名/邮箱输入 -->
            <div class="mb-4">
              <label
                for="username"
                class="mb-2 block text-sm font-medium text-[#1a1a1a]"
              >
                {{ isRegister ? "邮箱" : "用户名或邮箱" }}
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
                  :type="isRegister ? 'email' : 'text'"
                  required
                  class="block w-full rounded-lg border bg-white py-3 pl-10 pr-10 text-[#1a1a1a] placeholder-gray-400 focus:outline-none focus:ring-1"
                  :class="[
                    isRegister && form.username && !isValidEmail
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                      : isRegister && form.username && isValidEmail
                        ? 'border-green-300 focus:border-green-500 focus:ring-green-500'
                        : 'border-[#e5e5e5] focus:border-[#2563eb] focus:ring-[#2563eb]'
                  ]"
                  :placeholder="isRegister ? '请输入邮箱地址' : '请输入用户名或邮箱'"
                />
                <!-- 邮箱格式校验图标 -->
                <div
                  v-if="isRegister && form.username"
                  class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3"
                >
                  <svg
                    v-if="isValidEmail"
                    class="h-5 w-5 text-green-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <svg
                    v-else
                    class="h-5 w-5 text-red-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
              </div>
              <!-- 邮箱格式错误提示 -->
              <p
                v-if="isRegister && form.username && !isValidEmail"
                class="mt-1 text-xs text-red-500"
              >
                请输入有效的邮箱地址（如：example@email.com）
              </p>
            </div>

            <!-- 验证码输入 - 注册第二步显示 -->
            <div v-if="isRegister && requireVerify" class="mb-4">
              <label
                for="verifyCode"
                class="mb-2 block text-sm font-medium text-[#1a1a1a]"
              >
                验证码
              </label>
              <div class="relative flex gap-2">
                <div class="relative flex-1">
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
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                  </div>
                  <input
                    id="verifyCode"
                    v-model="form.verifyCode"
                    type="text"
                    required
                    maxlength="6"
                    class="block w-full rounded-lg border border-[#e5e5e5] bg-white py-3 pl-10 pr-3 text-[#1a1a1a] placeholder-gray-400 focus:border-[#2563eb] focus:outline-none focus:ring-1 focus:ring-[#2563eb]"
                    placeholder="请输入邮箱验证码"
                  />
                </div>
                <!-- 重新发送按钮 -->
                <button
                  type="button"
                  :disabled="resendCountdown > 0 || isResending"
                  class="whitespace-nowrap rounded-lg px-4 py-3 text-sm font-medium transition-colors"
                  :class="resendCountdown > 0 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-[#2563eb] text-white hover:bg-blue-700'"
                  @click="resendVerificationCode"
                >
                  <svg
                    v-if="isResending"
                    class="mr-1 inline h-4 w-4 animate-spin"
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
                  {{ resendCountdown > 0 ? `${resendCountdown}秒后重发` : '重新发送' }}
                </button>
              </div>
              <p class="mt-1 text-xs text-gray-500">
                验证码已发送至 {{ form.username }}
              </p>
            </div>

            <!-- 密码输入 -->
            <div class="mb-4">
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
                  minlength="8"
                  maxlength="32"
                  class="block w-full rounded-lg border border-[#e5e5e5] bg-white py-3 pl-10 pr-10 text-[#1a1a1a] placeholder-gray-400 focus:border-[#2563eb] focus:outline-none focus:ring-1 focus:ring-[#2563eb]"
                  :class="{ 'border-red-500 focus:border-red-500 focus:ring-red-500': isRegister && form.password && !isPasswordValid }"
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
              <!-- 密码规则提示 - 仅在注册时显示 -->
              <div v-if="isRegister" class="mt-2 space-y-1 text-xs">
                <p class="text-gray-500">密码要求：</p>
                <div class="flex flex-wrap gap-x-4 gap-y-1">
                  <span
                    :class="passwordChecks.length ? 'text-green-600' : 'text-gray-400'"
                    class="flex items-center"
                  >
                    <svg v-if="passwordChecks.length" class="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                    </svg>
                    <svg v-else class="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                    </svg>
                    8-32位字符
                  </span>
                  <span
                    :class="passwordChecks.noSpecialStart ? 'text-green-600' : 'text-gray-400'"
                    class="flex items-center"
                  >
                    <svg v-if="passwordChecks.noSpecialStart" class="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                    </svg>
                    <svg v-else class="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                    </svg>
                    不以特殊字符开头
                  </span>
                  <span
                    :class="passwordChecks.threeTypes ? 'text-green-600' : 'text-gray-400'"
                    class="flex items-center"
                  >
                    <svg v-if="passwordChecks.threeTypes" class="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                    </svg>
                    <svg v-else class="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                    </svg>
                    至少3种字符类型
                  </span>
                </div>
                <p class="text-gray-400">支持字符：小写字母、大写字母、数字、()!@#$%^&*|?><_-</p>
              </div>
            </div>

            <!-- 确认密码输入 - 仅注册时显示 -->
            <div v-if="isRegister" class="mb-6">
              <label
                for="confirmPassword"
                class="mb-2 block text-sm font-medium text-[#1a1a1a]"
              >
                确认密码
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
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <input
                  id="confirmPassword"
                  v-model="form.confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  required
                  minlength="6"
                  class="block w-full rounded-lg border border-[#e5e5e5] bg-white py-3 pl-10 pr-10 text-[#1a1a1a] placeholder-gray-400 focus:border-[#2563eb] focus:outline-none focus:ring-1 focus:ring-[#2563eb]"
                  placeholder="请再次输入密码"
                />
                <button
                  type="button"
                  class="absolute inset-y-0 right-0 flex items-center pr-3"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  <svg
                    v-if="showConfirmPassword"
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

            <!-- 登录时显示忘记密码 -->
            <div v-else class="mb-6 flex items-center justify-between">
              <div class="flex items-center">
                <input
                  id="remember"
                  v-model="form.remember"
                  type="checkbox"
                  class="h-4 w-4 rounded border-gray-300 text-[#2563eb] focus:ring-[#2563eb]"
                />
                <label for="remember" class="ml-2 block text-sm text-gray-600">
                  记住我
                </label>
              </div>
              <button
                type="button"
                class="text-sm font-medium text-[#2563eb] hover:text-blue-700"
                @click="showForgotPassword"
              >
                忘记密码？
              </button>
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

            <!-- 成功提示 -->
            <div
              v-if="successMessage"
              class="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-600"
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
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {{ successMessage }}
              </div>
            </div>

            <!-- 提交按钮 -->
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
              {{ getSubmitButtonText() }}
            </button>

            <!-- 返回上一步 - 验证码阶段显示 -->
            <button
              v-if="isRegister && requireVerify"
              type="button"
              class="mt-3 w-full text-center text-sm text-gray-500 hover:text-gray-700"
              @click="requireVerify = false; errorMessage = ''; successMessage = ''"
            >
              返回重新输入
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "../composables/useAuth";

const router = useRouter();
const { login, register, verifyRegistration, resendCode } = useAuth();

const form = reactive({
  username: "",
  password: "",
  confirmPassword: "",
  verifyCode: "",
  remember: false,
});

const isRegister = ref(false);
const requireVerify = ref(false);
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const isSubmitting = ref(false);
const isResending = ref(false);
const resendCountdown = ref(0);
const errorMessage = ref("");
const successMessage = ref("");
let countdownTimer: ReturnType<typeof setInterval> | null = null;

// 密码验证
const passwordChecks = computed(() => {
  const pwd = form.password;

  // 统计字符类型
  let types = 0;
  if (/[a-z]/.test(pwd)) types++; // 小写字母
  if (/[A-Z]/.test(pwd)) types++; // 大写字母
  if (/[0-9]/.test(pwd)) types++; // 数字
  if (/[()!@#$%^&*|?><_-]/.test(pwd)) types++; // 特殊字符

  return {
    length: pwd.length >= 8 && pwd.length <= 32,
    noSpecialStart: pwd.length > 0 && !/^[()!@#$%^&*|?><_-]/.test(pwd),
    threeTypes: types >= 3,
  };
});

const isPasswordValid = computed(() => {
  return passwordChecks.value.length &&
    passwordChecks.value.noSpecialStart &&
    passwordChecks.value.threeTypes;
});

// 获取提交按钮文本
function getSubmitButtonText() {
  if (isSubmitting.value) {
    if (isRegister.value && requireVerify.value) return "验证中...";
    return isRegister.value ? "注册中..." : "登录中...";
  }
  if (isRegister.value && requireVerify.value) return "验证并完成注册";
  return isRegister.value ? "注册" : "登录";
}

function toggleMode() {
  isRegister.value = !isRegister.value;
  requireVerify.value = false;
  errorMessage.value = "";
  successMessage.value = "";
  // 清空倒计时
  clearCountdown();
  // 清空表单
  form.username = "";
  form.password = "";
  form.confirmPassword = "";
  form.verifyCode = "";
}

// 邮箱格式校验
const isValidEmail = computed(() => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(form.username);
});

// 启动倒计时
function startCountdown(seconds = 60) {
  resendCountdown.value = seconds;
  clearCountdown();
  countdownTimer = setInterval(() => {
    resendCountdown.value--;
    if (resendCountdown.value <= 0) {
      clearCountdown();
    }
  }, 1000);
}

// 清除倒计时
function clearCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
}

// 重新发送验证码
async function resendVerificationCode() {
  if (resendCountdown.value > 0 || isResending.value) return;

  isResending.value = true;
  errorMessage.value = "";
  successMessage.value = "";

  try {
    const result = await resendCode();
    if (result.success) {
      successMessage.value = "验证码已重新发送至您的邮箱";
      startCountdown(60);
    } else {
      // 如果是用户已存在，直接提示
      if ((result as any).userExists) {
        errorMessage.value = "该邮箱已被注册，请直接登录";
        requireVerify.value = false;
        clearCountdown();
      } else {
        errorMessage.value = result.error || "发送失败，请稍后重试";
      }
    }
  } catch (error: any) {
    errorMessage.value = error.message || "发送失败，请稍后重试";
  } finally {
    isResending.value = false;
  }
}

function showForgotPassword() {
  errorMessage.value = "请联系管理员重置密码";
}

async function handleSubmit() {
  errorMessage.value = "";
  successMessage.value = "";
  isSubmitting.value = true;

  try {
    if (isRegister.value) {
      // 注册第二步：验证码验证
      if (requireVerify.value) {
        if (!form.verifyCode || form.verifyCode.length !== 6) {
          errorMessage.value = "请输入6位验证码";
          isSubmitting.value = false;
          return;
        }

        const result = await verifyRegistration(form.verifyCode);
        if (result.success) {
          successMessage.value = "注册成功！正在跳转...";
          clearCountdown();
          setTimeout(() => {
            router.push("/templates");
          }, 1500);
        } else {
          // 如果是用户已存在，回到登录模式
          if ((result as any).userExists) {
            requireVerify.value = false;
            isRegister.value = false;
            clearCountdown();
            errorMessage.value = result.error || "该邮箱已被注册，请直接登录";
          } else {
            errorMessage.value = result.error || "验证码错误";
          }
        }
        isSubmitting.value = false;
        return;
      }

      // 注册第一步：提交邮箱和密码
      // 验证邮箱格式
      if (!isValidEmail.value) {
        errorMessage.value = "请输入有效的邮箱地址";
        isSubmitting.value = false;
        return;
      }

      if (form.password !== form.confirmPassword) {
        errorMessage.value = "两次输入的密码不一致";
        isSubmitting.value = false;
        return;
      }

      // 验证密码规则
      if (!isPasswordValid.value) {
        errorMessage.value = "密码不符合安全要求，请检查密码规则";
        isSubmitting.value = false;
        return;
      }

      const result = await register(form.username, form.password);
      if (result.success) {
        if (result.requireVerify) {
          // 需要验证码验证
          requireVerify.value = true;
          startCountdown(60);
          successMessage.value = "验证码已发送至您的邮箱，请输入验证码完成注册";
        } else {
          // 直接注册成功
          successMessage.value = "注册成功！正在跳转...";
          setTimeout(() => {
            router.push("/templates");
          }, 1500);
        }
      } else {
        errorMessage.value = result.error || "注册失败，请检查邮箱是否已被注册";
      }
    } else {
      // 登录模式
      const result = await login(form.username, form.password);
      if (result.success) {
        router.push("/templates");
      } else {
        errorMessage.value = result.error || "登录失败，请检查用户名和密码";
      }
    }
  } catch (error: any) {
    errorMessage.value = error.message || (isRegister.value ? "注册失败，请稍后重试" : "登录失败，请稍后重试");
  } finally {
    isSubmitting.value = false;
  }
}
</script>
