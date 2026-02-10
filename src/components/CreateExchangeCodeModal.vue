<template>
  <div
    v-if="visible"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    @click.self="close"
  >
    <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
      <!-- 标题 -->
      <div class="mb-6 text-center">
        <div class="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500">
          <svg class="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
            />
          </svg>
        </div>
        <h2 class="text-xl font-bold text-[#1a1a1a]">生成兑换码</h2>
        <p class="mt-1 text-sm text-gray-500">选择会员时长和数量生成兑换码</p>
      </div>

      <!-- 时长选择 -->
      <div class="mb-6 space-y-3">
        <label class="block text-sm font-medium text-gray-700">选择会员时长</label>
        <div
          v-for="option in durationOptions"
          :key="option.value"
          @click="selectedDuration = option.value"
          class="flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 transition-all"
          :class="selectedDuration === option.value ? 'border-[#2563eb] bg-blue-50' : 'border-gray-200 hover:border-gray-300'"
        >
          <div class="flex items-center gap-3">
            <!-- 选中状态 -->
            <div class="flex h-5 w-5 items-center justify-center rounded-full border-2" :class="selectedDuration === option.value ? 'border-[#2563eb] bg-[#2563eb]' : 'border-gray-300'">
              <svg v-if="selectedDuration === option.value" class="h-3 w-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
              </svg>
            </div>

            <div>
              <p class="font-medium text-[#1a1a1a]">{{ option.label }}</p>
              <p class="text-xs text-gray-500">{{ option.desc }}</p>
            </div>
          </div>

          <div class="text-right">
            <p class="text-lg font-bold text-[#2563eb]">{{ option.durationText }}</p>
          </div>
        </div>
      </div>

      <!-- 生成数量选择 -->
      <div class="mb-6">
        <label class="block mb-3 text-sm font-medium text-gray-700">选择生成数量</label>
        <div class="grid grid-cols-5 gap-2">
          <div
            v-for="option in quantityOptions"
            :key="option"
            @click="selectedQuantity = option"
            class="cursor-pointer rounded-lg border-2 p-3 text-center transition-all hover:border-[#2563eb] hover:bg-blue-50"
            :class="selectedQuantity === option ? 'border-[#2563eb] bg-blue-50' : 'border-gray-200'"
          >
            <p class="font-semibold" :class="selectedQuantity === option ? 'text-[#2563eb]' : 'text-gray-700'">{{ option }}</p>
            <p class="text-xs text-gray-500">个</p>
          </div>
        </div>
      </div>

      <!-- 错误提示 -->
      <div v-if="errorMessage" class="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
        <p class="text-sm text-red-600">{{ errorMessage }}</p>
      </div>

      <!-- 确认按钮 -->
      <button
        @click="handleGenerate"
        :disabled="!selectedDuration || isGenerating"
        class="w-full rounded-xl bg-gradient-to-r from-[#2563eb] to-blue-600 py-3.5 text-sm font-medium text-white transition-all hover:from-blue-600 hover:to-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span v-if="isGenerating" class="flex items-center justify-center gap-2">
          <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
          </svg>
          生成中...
        </span>
        <span v-else>
          立即生成
        </span>
      </button>

      <!-- 取消按钮 -->
      <button
        @click="close"
        :disabled="isGenerating"
        class="mt-3 w-full rounded-xl py-3 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        取消
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { callFunction } from '../utils/cloudbase';

const props = defineProps<{
  visible: boolean;
}>();

const emit = defineEmits<{
  close: [];
  success: [];
}>();

const durationOptions = [
  { value: 3, label: '3个月', desc: '适合短期使用', durationText: '3个月' },
  { value: 6, label: '6个月', desc: '适合中期使用', durationText: '6个月' },
  { value: 12, label: '12个月', desc: '适合长期使用', durationText: '1年' },
];

const quantityOptions = [10, 20, 30, 40, 50];

const selectedDuration = ref<number>(3);
const selectedQuantity = ref<number>(10);
const isGenerating = ref(false);
const errorMessage = ref('');

async function handleGenerate() {
  if (!selectedDuration.value) return;

  isGenerating.value = true;
  errorMessage.value = '';

  try {
    // 调用云函数生成兑换码
    const result = await callFunction('generateExchangeCode', {
      duration: selectedDuration.value,
      count: selectedQuantity.value,
    });

    console.log('生成兑换码结果:', result);

    // 无论成功失败都显示用户ID
    const openid = result.result?.openid || result.result?.data?.openid || '';

    if (result.result && result.result.code === 0) {
      // 生成成功
      emit('success');
      const count = result.result.data?.codes?.length || selectedQuantity.value;
      alert(`成功生成 ${count} 个兑换码！\n用户ID: ${openid}`);
    } else {
      // 生成失败
      const message = result.result?.message || '生成兑换码失败，请稍后重试';
      errorMessage.value = message;
      alert(`${message}\n用户ID: ${openid}`);
    }
  } catch (error: any) {
    console.error('生成兑换码失败:', error);
    errorMessage.value = error.message || '生成兑换码失败，请稍后重试';
  } finally {
    isGenerating.value = false;
  }
}

function close() {
  errorMessage.value = '';
  emit('close');
}
</script>
