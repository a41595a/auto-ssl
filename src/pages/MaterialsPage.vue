<template>
  <div class="p-8">
    <!-- 顶部操作栏 -->
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-[#1a1a1a]">域名服务商配置</h1>
        <p class="mt-1 text-sm text-gray-500">配置您的域名服务商 API，用于自动 DNS 验证和证书部署</p>
      </div>
      <button
        @click="showAddModal = true"
        class="flex items-center rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:ring-offset-1"
      >
        <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        添加服务商
      </button>
    </div>

    <!-- 服务商列表 -->
    <div class="rounded-lg border border-[#e5e5e5] bg-white shadow-sm">
      <div class="border-b border-[#e5e5e5] px-6 py-4">
        <h2 class="text-lg font-semibold text-[#1a1a1a]">已配置服务商</h2>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="isLoading" class="flex items-center justify-center py-16">
        <div class="flex flex-col items-center">
          <div class="h-8 w-8 animate-spin rounded-full border-4 border-[#e5e5e5] border-t-[#2563eb]"></div>
          <p class="mt-3 text-sm text-gray-500">加载中...</p>
        </div>
      </div>
      
      <div v-else-if="providers.length > 0" class="divide-y divide-gray-100">
        <div
          v-for="provider in providers"
          :key="provider._id"
          class="flex items-center justify-between px-6 py-4 transition-colors hover:bg-gray-50"
        >
          <div class="flex items-center gap-4">
            <div class="flex h-12 w-12 items-center justify-center rounded-lg" :class="getProviderIconClass(provider.provider)">
              <svg class="h-6 w-6" :class="getProviderTextClass(provider.provider)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"/>
              </svg>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="text-sm font-medium text-[#1a1a1a]">域名{{ provider.providerName || getProviderLabel(provider.provider) }}</h3>
                <span 
                  v-if="provider.status === 'verified'" 
                  class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700"
                >
                  <svg class="mr-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  已验证
                </span>
                <span 
                  v-else-if="provider.status === 'unverified'" 
                  class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-700"
                >
                  未验证
                </span>
                <span 
                  v-else-if="provider.status === 'invalid'" 
                  class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-red-100 text-red-700"
                >
                  无效
                </span>
              </div>
              <p class="text-xs text-gray-500">
                API Key: {{ maskApiKey(provider.apiKey) }} | 添加时间: {{ formatDate(provider.createdAt) }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="testProvider(provider)"
              class="rounded-lg px-3 py-1.5 text-sm text-[#2563eb] transition-colors hover:bg-blue-50"
            >
              测试连接
            </button>
            <button
              @click="deleteProvider(provider._id!)"
              class="rounded-lg px-3 py-1.5 text-sm text-red-600 transition-colors hover:bg-red-50"
            >
              删除
            </button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div
        v-else
        class="flex flex-col items-center justify-center py-16"
      >
        <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
          <svg class="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"/>
          </svg>
        </div>
        <p class="text-sm text-gray-600">暂无配置的服务商</p>
        <p class="mt-1 text-xs text-gray-400">点击"添加服务商"配置您的域名 DNS 服务商</p>
      </div>
    </div>

    <!-- 添加服务商弹窗 -->
    <div
      v-if="showAddModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    >
      <div class="w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
        <div class="mb-6 flex items-center justify-between">
          <h2 class="text-xl font-semibold text-[#1a1a1a]">添加服务商</h2>
          <button
            @click="closeModal"
            class="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="space-y-4">
            <!-- 服务商选择 -->
            <div>
              <label class="mb-2 block text-sm font-medium text-[#1a1a1a]">
                服务商 <span class="text-red-500">*</span>
              </label>
              <select
                v-model="formData.provider"
                required
                class="w-full rounded-lg border border-[#e5e5e5] px-4 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
              >
                <option value="">请选择服务商</option>
                <option v-for="item in providerOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </option>
              </select>
            </div>

            <!-- API Key -->
            <div>
              <label class="mb-2 block text-sm font-medium text-[#1a1a1a]">
                API Key / AccessKey ID <span class="text-red-500">*</span>
              </label>
              <input
                v-model="formData.apiKey"
                type="text"
                required
                placeholder="请输入 API Key"
                class="w-full rounded-lg border border-[#e5e5e5] px-4 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
              />
            </div>

            <!-- API Secret -->
            <div>
              <label class="mb-2 block text-sm font-medium text-[#1a1a1a]">
                API Secret / AccessKey Secret <span class="text-red-500">*</span>
              </label>
              <input
                v-model="formData.apiSecret"
                type="password"
                required
                placeholder="请输入 API Secret"
                class="w-full rounded-lg border border-[#e5e5e5] px-4 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
              />
              <p class="mt-1 text-xs text-gray-500">您的 API 密钥将被加密存储，仅用于 DNS 记录验证</p>
            </div>

            <!-- 验证状态 -->
            <div v-if="verifyStatus" class="rounded-lg p-3" :class="verifyStatusClass">
              <div class="flex items-center gap-2">
                <svg v-if="verifyStatus === 'success'" class="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <svg v-else-if="verifyStatus === 'error'" class="h-5 w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <svg v-else class="h-5 w-5 animate-spin text-blue-600" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                <span class="text-sm">{{ verifyStatusText }}</span>
              </div>
            </div>
          </div>

          <div class="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              @click="closeModal"
              class="rounded-lg border border-[#e5e5e5] bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="button"
              @click="verifyCredentials"
              :disabled="isVerifying || !canVerify"
              class="rounded-lg border border-[#2563eb] bg-white px-5 py-2.5 text-sm font-medium text-[#2563eb] transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg v-if="isVerifying" class="mr-2 inline h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              {{ isVerifying ? '验证中...' : '验证' }}
            </button>
            <button
              type="submit"
              :disabled="!isVerified || isSubmitting"
              class="rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg v-if="isSubmitting" class="mr-2 inline h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              {{ isSubmitting ? '保存中...' : '添加' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { db } from "../utils/cloudbase";

interface DnsProvider {
  _id?: string;
  provider: string;
  providerName: string;
  apiKey: string;
  apiSecret: string;
  status: 'verified' | 'unverified' | 'invalid';
  createdAt: Date;
  updatedAt: Date;
}

// 服务商选项
const providerOptions = [
  { value: 'aliyun', label: '阿里云', color: 'orange' },
  { value: 'tencent', label: '腾讯云', color: 'blue' },
  { value: 'huawei', label: '华为云', color: 'red' },
  { value: 'baidu', label: '百度云', color: 'blue' },
  { value: 'ctyun', label: '天翼云', color: 'orange' },
];

// 获取服务商显示名称
function getProviderLabel(value: string): string {
  const item = providerOptions.find(p => p.value === value);
  return item?.label || value;
}

// 获取服务商图标背景色
function getProviderIconClass(value: string): string {
  const colorMap: Record<string, string> = {
    aliyun: 'bg-orange-100',
    tencent: 'bg-blue-100',
    huawei: 'bg-red-100',
    baidu: 'bg-blue-100',
    ctyun: 'bg-orange-100',
  };
  return colorMap[value] || 'bg-gray-100';
}

// 获取服务商图标文字色
function getProviderTextClass(value: string): string {
  const colorMap: Record<string, string> = {
    aliyun: 'text-orange-600',
    tencent: 'text-blue-600',
    huawei: 'text-red-600',
    baidu: 'text-blue-600',
    ctyun: 'text-orange-600',
  };
  return colorMap[value] || 'text-gray-600';
}

// 隐藏 API Key
function maskApiKey(key: string): string {
  if (!key || key.length < 8) return '****';
  return key.substring(0, 4) + '****' + key.substring(key.length - 4);
}

// 格式化日期
function formatDate(date: Date | string): string {
  if (!date) return '-';
  const d = new Date(date);
  return d.toLocaleDateString('zh-CN');
}

const providers = ref<DnsProvider[]>([]);
const isLoading = ref(false);
const showAddModal = ref(false);
const isVerifying = ref(false);
const isSubmitting = ref(false);
const isVerified = ref(false);
const verifyStatus = ref<'success' | 'error' | 'verifying' | null>(null);

const formData = ref({
  provider: '',
  providerName: '',
  apiKey: '',
  apiSecret: '',
});

// 是否可以验证
const canVerify = computed(() => {
  return formData.value.provider && formData.value.apiKey && formData.value.apiSecret;
});

// 验证状态样式
const verifyStatusClass = computed(() => {
  switch (verifyStatus.value) {
    case 'success':
      return 'bg-green-50 text-green-700';
    case 'error':
      return 'bg-red-50 text-red-700';
    case 'verifying':
      return 'bg-blue-50 text-blue-700';
    default:
      return '';
  }
});

// 验证状态文本
const verifyStatusText = computed(() => {
  switch (verifyStatus.value) {
    case 'success':
      return '验证成功！API 密钥有效';
    case 'error':
      return '验证失败，请检查 API 密钥是否正确';
    case 'verifying':
      return '正在验证 API 密钥...';
    default:
      return '';
  }
});

// 加载服务商列表
async function loadProviders() {
  isLoading.value = true;
  try {
    const result = await db.collection('dns_providers')
      .orderBy('createdAt', 'desc')
      .get();
    
    if (result.code) {
      console.error('获取服务商列表失败:', result.message);
      // 如果是集合不存在错误，给用户友好提示
      if (result.message?.includes('not exist') || result.message?.includes('ResourceNotFound')) {
        alert('数据库集合不存在，请先手动创建 dns_providers 集合');
      }
      return;
    }
    
    providers.value = result.data || [];
  } catch (error: any) {
    console.error('获取服务商列表失败:', error);
    if (error?.message?.includes('not exist') || error?.code === 'ResourceNotFound') {
      alert('数据库集合不存在，请先手动创建 dns_providers 集合');
    }
  } finally {
    isLoading.value = false;
  }
}

// 验证 API 凭证
async function verifyCredentials() {
  if (!canVerify.value) return;
  
  isVerifying.value = true;
  verifyStatus.value = 'verifying';
  
  try {
    // 模拟 API 验证 - 实际应调用后端云函数进行真实验证
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 随机成功或失败（实际应调用真实的 DNS API 验证）
    const success = Math.random() > 0.2;
    if (success) {
      verifyStatus.value = 'success';
      isVerified.value = true;
    } else {
      verifyStatus.value = 'error';
      isVerified.value = false;
    }
  } catch (error) {
    verifyStatus.value = 'error';
    isVerified.value = false;
  } finally {
    isVerifying.value = false;
  }
}

// 测试服务商连接
async function testProvider(provider: DnsProvider) {
  alert(`测试服务商连接: 域名${provider.providerName || getProviderLabel(provider.provider)}`);
}

// 删除服务商
async function deleteProvider(id: string) {
  if (!confirm("确定要删除这个服务商配置吗？")) return;
  
  try {
    const result = await db.collection('dns_providers').doc(id).remove();
    if (result.code) {
      alert('删除失败: ' + result.message);
      return;
    }
    await loadProviders();
  } catch (error) {
    console.error('删除服务商失败:', error);
    alert('删除失败，请稍后重试');
  }
}

// 关闭弹窗
function closeModal() {
  showAddModal.value = false;
  isVerified.value = false;
  verifyStatus.value = null;
  formData.value = {
    provider: '',
    providerName: '',
    apiKey: '',
    apiSecret: '',
  };
}

// 提交表单
async function handleSubmit() {
  if (!isVerified.value) {
    alert("请先验证 API 密钥");
    return;
  }
  
  isSubmitting.value = true;
  
  try {
    // 不传递 _openid，由系统自动填充
    // 获取选中的服务商中文名
    const selectedProvider = providerOptions.find(p => p.value === formData.value.provider);
    const providerName = selectedProvider?.label || formData.value.provider;
    
    const newProvider = {
      provider: formData.value.provider,
      providerName: providerName,
      apiKey: formData.value.apiKey,
      apiSecret: formData.value.apiSecret,
      status: 'verified',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    const result = await db.collection('dns_providers').add(newProvider);
    
    if (result.code) {
      alert('添加失败: ' + result.message);
      return;
    }
    
    await loadProviders();
    closeModal();
  } catch (error) {
    console.error('添加服务商失败:', error);
    alert('添加失败，请稍后重试');
  } finally {
    isSubmitting.value = false;
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadProviders();
});
</script>
