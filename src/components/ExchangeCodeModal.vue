<template>
  <div
    v-if="visible"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    @click.self="close"
  >
    <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
      <!-- 标题 -->
      <div class="mb-6 text-center">
        <div class="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-emerald-500">
          <svg class="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <h2 class="text-xl font-bold text-[#1a1a1a]">{{ title || '证书续期' }}</h2>
        <p class="mt-1 text-sm text-gray-500">输入兑换码进行权益核销</p>

        <!-- 微信提示 -->
        <div class="mt-4 rounded-lg bg-blue-50 px-4 py-3">
          <p class="text-sm text-blue-800">领取兑换码请添加微信</p>
          <div class="mt-2 flex items-center justify-center gap-2">
            <span class="font-mono text-base font-semibold text-blue-900">xkai806</span>
            <button
              @click="copyWechat"
              class="inline-flex items-center rounded bg-blue-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-blue-700"
            >
              <svg v-if="!copied" class="mr-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
              </svg>
              {{ copied ? '已复制' : '复制' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 输入兑换码 -->
      <div v-if="!queryResult" class="space-y-4">
        <div>
          <label class="mb-2 block text-sm font-medium text-[#1a1a1a]">
            兑换码
          </label>
          <input
            v-model="exchangeCode"
            type="text"
            placeholder="请输入12位兑换码"
            maxlength="12"
            class="w-full rounded-lg border border-[#e5e5e5] px-4 py-3 text-center text-lg font-mono uppercase tracking-widest focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
            @input="exchangeCode = exchangeCode.toUpperCase()"
            @keyup.enter="handleQuery"
          />
          <p class="mt-2 text-center text-xs text-gray-400">兑换码为12位字母数字组合</p>
        </div>

        <!-- 错误提示 -->
        <div v-if="errorMsg" class="rounded-lg bg-red-50 px-4 py-3 text-center">
          <p class="text-sm text-red-600">{{ errorMsg }}</p>
        </div>

        <!-- 操作按钮 -->
        <div class="flex gap-3">
          <button
            @click="close"
            class="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
          >
            取消
          </button>
          <button
            @click="handleQuery"
            :disabled="!canQuery || isQuerying"
            class="flex-1 rounded-xl bg-[#2563eb] py-3 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span v-if="isQuerying" class="flex items-center justify-center gap-2">
              <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              核验中...
            </span>
            <span v-else>核验</span>
          </button>
        </div>
      </div>

      <!-- 查询结果 - 未查询到 -->
      <div v-else-if="queryResult.status === 'not_found'" class="space-y-4">
        <div class="rounded-lg border border-red-200 bg-red-50 px-6 py-8 text-center">
          <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <svg class="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </div>
          <p class="text-base font-medium text-red-700">未查询到兑换码</p>
          <p class="mt-1 text-sm text-red-500">请检查兑换码是否正确</p>
        </div>
        <button
          @click="resetQuery"
          class="w-full rounded-xl bg-gray-100 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
        >
          重新输入
        </button>
      </div>

      <!-- 查询结果 - 已使用 -->
      <div v-else-if="queryResult.status === 'used'" class="space-y-4">
        <div class="rounded-lg border border-amber-200 bg-amber-50 px-6 py-8 text-center">
          <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
            <svg class="h-6 w-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <p class="text-base font-medium text-amber-700">兑换码已使用</p>
          <p class="mt-1 text-sm text-amber-600">
            该兑换码已于 {{ formatDate(queryResult.usedAt) }} 被使用
          </p>
        </div>
        <button
          @click="resetQuery"
          class="w-full rounded-xl bg-gray-100 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
        >
          重新输入
        </button>
      </div>

      <!-- 查询结果 - 未使用 -->
      <div v-else-if="queryResult.status === 'unused'" class="space-y-4">
        <div class="rounded-lg border border-green-200 bg-green-50 px-6 py-6 text-center">
          <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <svg class="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <p class="text-base font-medium text-green-700">兑换码有效</p>
          <div class="mt-3 space-y-1 text-sm text-green-600">
            <p>可兑换时长: <span class="font-semibold">{{ queryResult.duration }} 个月</span></p>
            <p>域名数量: <span class="font-semibold">{{ benefitDomainNum }} 个</span></p>
          </div>
        </div>

        <!-- 兑换按钮 -->
        <button
          @click="handleRedeem"
          :disabled="isRedeeming"
          class="w-full rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 py-3.5 text-sm font-medium text-white transition-all hover:from-green-600 hover:to-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span v-if="isRedeeming" class="flex items-center justify-center gap-2">
            <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
            </svg>
            兑换中...
          </span>
          <span v-else>立即使用</span>
        </button>

        <button
          @click="resetQuery"
          class="w-full rounded-xl py-3 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-50"
        >
          重新输入
        </button>
      </div>

      <!-- 兑换成功 -->
      <div v-else-if="queryResult.status === 'success'" class="space-y-4">
        <div class="rounded-lg border border-green-200 bg-green-50 px-6 py-8 text-center">
          <div class="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <svg class="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <p class="text-lg font-medium text-green-700">兑换成功！</p>
          <div class="mt-4 space-y-2 text-sm text-green-600">
            <p>权益类型: <span class="font-semibold">{{ queryResult.rights?.rightName }}</span></p>
            <p>域名数量: <span class="font-semibold">{{ queryResult.rights?.domainNum }} 个</span></p>
            <p>到期时间: <span class="font-semibold">{{ formatDate(queryResult.rights?.expireTime) }}</span></p>
          </div>
        </div>
        <button
          @click="close"
          class="w-full rounded-xl bg-[#2563eb] py-3 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8]"
        >
          确定
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { callFunction, getCurrentUser } from '../utils/cloudbase';
import { db } from '../utils/cloudbase';

interface QueryResult {
  status: 'not_found' | 'used' | 'unused' | 'success';
  code?: string;
  duration?: number;
  usedAt?: string;
  usedBy?: string;
  createdAt?: string;
  rights?: {
    rightName: string;
    domainNum: number;
    expireTime: string;
    vipType: number;
  };
  monthsAdded?: number;
}

const props = defineProps<{
  visible: boolean;
  title?: string;  // 自定义标题
}>();

const emit = defineEmits<{
  close: [];
  success: [result: QueryResult];
}>();

const exchangeCode = ref('');
const isQuerying = ref(false);
const isRedeeming = ref(false);
const errorMsg = ref('');
const queryResult = ref<QueryResult | null>(null);
const benefitDomainNum = ref(3);
const copied = ref(false);

// 是否可以核验
const canQuery = computed(() => {
  return exchangeCode.value.trim().length === 12;
});

// 加载会员权益配置
async function loadBenefitConfig() {
  try {
    const { data } = await db.collection('vip-benefit')
      .where({ vipType: 1 })
      .limit(1)
      .get();
    
    if (data && data.length > 0) {
      benefitDomainNum.value = data[0].domainNum || 3;
    }
  } catch (error) {
    console.error('加载权益配置失败:', error);
  }
}

// 获取当前用户ID
async function getUserId(): Promise<string | null> {
  try {
    const user = await getCurrentUser();
    return user?.id || user?.uuid || user?._id || null;
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return null;
  }
}

// 核验兑换码
async function handleQuery() {
  if (!canQuery.value || isQuerying.value) return;

  isQuerying.value = true;
  errorMsg.value = '';

  try {
    const userId = await getUserId();
    const result = await callFunction('redeemExchangeCode', {
      code: exchangeCode.value.trim(),
      action: 'query',
      userId: userId || '',
    });

    console.log('核验结果:', result);

    if (result.result && result.result.code === 0) {
      queryResult.value = result.result.data;
    } else {
      errorMsg.value = result.result?.message || '核验失败，请重试';
    }
  } catch (error: any) {
    console.error('核验兑换码失败:', error);
    errorMsg.value = error.message || '核验失败，请重试';
  } finally {
    isQuerying.value = false;
  }
}

// 使用兑换码
async function handleRedeem() {
  if (isRedeeming.value) return;

  isRedeeming.value = true;

  try {
    const userId = await getUserId();
    const result = await callFunction('redeemExchangeCode', {
      code: exchangeCode.value.trim(),
      action: 'redeem',
      userId: userId || '',
    });

    console.log('兑换结果:', result);

    if (result.result && result.result.code === 0) {
      queryResult.value = result.result.data;
      
      // 兑换成功后，调用 getCurrentUser 云函数更新用户信息
      try {
        const userInfoResult = await callFunction('getCurrentUser', {});
        console.log('获取当前用户结果:', userInfoResult);
        
        if (userInfoResult.result && userInfoResult.result.code === 0) {
          // 更新弹窗中显示的权益信息
          const userRights = userInfoResult.result.data?.user?.rights;
          if (userRights) {
            queryResult.value = {
              ...queryResult.value,
              rights: userRights,
            };
          }
        }
      } catch (userError) {
        console.error('获取当前用户信息失败:', userError);
      }
      
      emit('success', result.result.data);
    } else {
      errorMsg.value = result.result?.message || '兑换失败，请重试';
    }
  } catch (error: any) {
    console.error('兑换失败:', error);
    errorMsg.value = error.message || '兑换失败，请重试';
  } finally {
    isRedeeming.value = false;
  }
}

// 重置查询状态
function resetQuery() {
  queryResult.value = null;
  errorMsg.value = '';
}

// 格式化日期
function formatDate(date: string | Date | undefined): string {
  if (!date) return '-';
  const d = new Date(date);
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

// 复制微信号
function copyWechat() {
  navigator.clipboard.writeText('xkai806').then(() => {
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  }).catch(err => {
    console.error('复制失败:', err);
    alert('复制失败，请手动复制微信号: xkai806');
  });
}

function close() {
  exchangeCode.value = '';
  queryResult.value = null;
  errorMsg.value = '';
  isQuerying.value = false;
  isRedeeming.value = false;
  copied.value = false;
  emit('close');
}

// 监听弹窗显示状态
watch(() => props.visible, (newVal) => {
  if (newVal) {
    loadBenefitConfig();
  }
});
</script>
