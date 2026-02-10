<template>
  <div class="p-8">
    <!-- 统计信息栏 -->
    <div class="mb-6 flex items-center justify-between rounded-lg border border-[#e5e5e5] bg-white px-6 py-4">
      <div class="flex items-center gap-6">
        <div class="flex items-center gap-2">
          <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
            <svg class="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <div>
            <p class="text-xs text-gray-500">已托管域名</p>
            <p class="text-lg font-semibold text-[#1a1a1a]">{{ hostedCount }} <span class="text-sm font-normal text-gray-400">/ {{ maxLimit }}</span></p>
          </div>
        </div>

        <!-- 当前权益信息 -->
        <div class="flex items-center gap-2 border-l border-gray-200 pl-6">
          <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
            <svg class="h-5 w-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <div>
            <p class="text-xs text-gray-500">当前权益</p>
            <p class="text-sm font-medium text-[#1a1a1a]">{{ currentUser?.rights?.rightName || '普通用户' }}</p>
          </div>
        </div>

        <!-- 权益到期时间 -->
        <div v-if="currentUser?.rights?.expireTime" class="flex items-center gap-2">
          <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
            <svg class="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
          </div>
          <div>
            <p class="text-xs text-gray-500">权益到期</p>
            <p class="text-sm font-medium text-[#1a1a1a]">{{ formatDate(currentUser.rights.expireTime) }}</p>
          </div>
        </div>

        <!-- 领取会员按钮 -->
        <div v-if="currentUser?.rights?.vipType !== 1" class="flex items-center gap-2">
          <button
            @click="openExchangeModal('免费领取会员')"
            class="flex items-center rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-sm font-medium text-white transition-all hover:from-amber-500 hover:to-orange-600"
          >
            <svg class="mr-1.5 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/>
            </svg>
            免费领取会员
          </button>
        </div>
      </div>
      <button
        @click="openAddModal"
        :disabled="hostedCount >= maxLimit"
        class="flex items-center rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        添加域名
      </button>
    </div>

    <!-- 域名列表 -->
    <div class="rounded-lg border border-[#e5e5e5] bg-white shadow-sm">
      <div class="border-b border-[#e5e5e5] px-6 py-4">
        <h2 class="text-lg font-semibold text-[#1a1a1a]">已托管域名列表</h2>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="isLoading" class="flex items-center justify-center py-16">
        <div class="flex flex-col items-center">
          <div class="h-8 w-8 animate-spin rounded-full border-4 border-[#e5e5e5] border-t-[#2563eb]"></div>
          <p class="mt-3 text-sm text-gray-500">加载中...</p>
        </div>
      </div>
      
      <div v-else-if="domainsWithStatus.length > 0" class="divide-y divide-gray-100">
        <div
          v-for="domain in domainsWithStatus"
          :key="domain._id"
          class="flex items-center justify-between px-6 py-4 transition-colors hover:bg-gray-50"
        >
          <div class="flex items-center gap-4">
            <div class="flex h-10 w-10 items-center justify-center rounded-lg" :class="getStatusIconClass(domain.status)">
              <svg class="h-5 w-5" :class="getStatusTextClass(domain.status)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="text-sm font-medium text-[#1a1a1a]">{{ domain.name }}</h3>
                <span 
                  v-if="domain.status === 'active'" 
                  class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700"
                >
                  正常
                </span>
                <span 
                  v-else-if="domain.status === 'expiring'" 
                  class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-700"
                >
                  即将过期
                </span>
                <span 
                  v-else-if="domain.status === 'expired'" 
                  class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-red-100 text-red-700"
                >
                  已过期
                </span>
              </div>
              <p class="text-xs text-gray-500">
                服务商: {{ domain.providerName || getProviderLabel(domain.providerId) }} | 
                证书到期: {{ formatDate(domain.certExpiry) }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="viewDomain(domain)"
              class="rounded-lg px-3 py-1.5 text-sm text-[#2563eb] transition-colors hover:bg-blue-50"
            >
              查看
            </button>
            <!-- 只有过期的域名才显示续期按钮 -->
            <button
              v-if="domain.status === 'expired'"
              @click="renewCert(domain)"
              class="rounded-lg px-3 py-1.5 text-sm font-medium text-amber-600 transition-colors hover:bg-amber-50"
            >
              续期
            </button>
            <button
              @click="deleteDomain(domain._id!)"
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
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
          </svg>
        </div>
        <p class="text-sm text-gray-600">暂无托管域名</p>
        <p class="mt-1 text-xs text-gray-400">点击"添加域名"开始托管您的 SSL 证书</p>
      </div>
    </div>

    <!-- 兑换码核销弹窗 -->
    <ExchangeCodeModal
      :visible="showExchangeModal"
      :title="exchangeModalTitle"
      @close="showExchangeModal = false"
      @success="handleExchangeSuccess"
    />

    <!-- 添加域名弹窗 -->
    <div
      v-if="showAddModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    >
      <div class="w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
        <div class="mb-6 flex items-center justify-between">
          <h2 class="text-xl font-semibold text-[#1a1a1a]">添加域名</h2>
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
            <!-- 域名 -->
            <div>
              <label class="mb-2 block text-sm font-medium text-[#1a1a1a]">
                域名 <span class="text-red-500">*</span>
              </label>
              <input
                v-model="formData.name"
                type="text"
                required
                placeholder="例如: example.com"
                class="w-full rounded-lg border border-[#e5e5e5] px-4 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
              />
              <p class="mt-1 text-xs text-gray-500">支持通配符域名，如 *.example.com</p>
            </div>

            <!-- 服务商选择 -->
            <div>
              <label class="mb-2 block text-sm font-medium text-[#1a1a1a]">
                DNS 服务商 <span class="text-red-500">*</span>
              </label>
              <div v-if="isLoadingProviders" class="flex items-center gap-2 py-2 text-sm text-gray-500">
                <div class="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
                加载服务商列表...
              </div>
              <select
                v-else-if="providers.length > 0"
                v-model="formData.providerId"
                required
                class="w-full rounded-lg border border-[#e5e5e5] px-4 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
              >
                <option value="">请选择服务商</option>
                <option v-for="provider in providers" :key="provider._id" :value="provider._id">
                  {{ getProviderLabel(provider.provider) }} - {{ maskApiKey(provider.apiKey) }}
                </option>
              </select>
              <div v-else class="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                暂无可用服务商，请先前往
                <RouterLink to="/materials" class="font-medium text-amber-600 hover:underline">域名服务商配置</RouterLink>
                添加服务商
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
              type="submit"
              :disabled="isSubmitting || providers.length === 0"
              class="rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg v-if="isSubmitting" class="mr-2 inline h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              {{ isSubmitting ? '添加中...' : '添加' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { db } from "../utils/cloudbase";
import { useAuth } from "../composables/useAuth";
import ExchangeCodeModal from "../components/ExchangeCodeModal.vue";

const { currentUser } = useAuth();

interface Domain {
  _id?: string;
  name: string;
  providerId: string;
  providerName: string;
  status: 'active' | 'expiring' | 'expired';
  certExpiry: Date;
  createdAt: Date;
}

interface DnsProvider {
  _id?: string;
  provider: string;
  providerName: string;
  apiKey: string;
  // apiSecret 不返回给前端
}

// 服务商选项映射
const providerOptions = [
  { value: 'aliyun', label: '阿里云' },
  { value: 'tencent', label: '腾讯云' },
  { value: 'huawei', label: '华为云' },
  { value: 'baidu', label: '百度云' },
  { value: 'ctyun', label: '天翼云' },
];

// 获取服务商显示名称
function getProviderLabel(value: string): string {
  const item = providerOptions.find(p => p.value === value);
  return item?.label || value;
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

const domains = ref<Domain[]>([]);
const providers = ref<DnsProvider[]>([]);
const isLoading = ref(false);
const isLoadingProviders = ref(false);
const isSubmitting = ref(false);
const showAddModal = ref(false);

// 用户配额 - 从当前用户权益的 domainNum 读取
const maxLimit = computed(() => {
  const domainNum = currentUser.value?.rights?.domainNum;
  console.log('domainNum', domainNum);
  console.log(typeof domainNum === 'number');
  return typeof domainNum === 'number' ? domainNum : 0; // 默认值为 1
});

const hostedCount = computed(() => domains.value.length);

// 兑换码核销弹窗
const showExchangeModal = ref(false);
const currentRenewDomain = ref<Domain | null>(null);
const exchangeModalTitle = ref('证书续期');

const formData = ref({
  name: "",
  providerId: "",
});

// 计算域名状态
function calculateDomainStatus(certExpiry: Date | string): 'active' | 'expiring' | 'expired' {
  const expiryDate = new Date(certExpiry);
  const now = new Date();
  const oneMonthLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  
  if (expiryDate < now) {
    // 已过期
    return 'expired';
  } else if (expiryDate <= oneMonthLater) {
    // 一个月内即将过期
    return 'expiring';
  } else {
    // 正常（过期时间超过1个月）
    return 'active';
  }
}

// 获取处理后的域名列表（带状态）
const domainsWithStatus = computed(() => {
  return domains.value.map(domain => ({
    ...domain,
    status: calculateDomainStatus(domain.certExpiry)
  }));
});

// 加载域名列表
async function loadDomains() {
  isLoading.value = true;
  try {
    const result = await db.collection('domain')
      .orderBy('createdAt', 'desc')
      .get();
    
    if (result.code) {
      console.error('获取域名列表失败:', result.message);
      return;
    }
    
    domains.value = result.data || [];
  } catch (error: any) {
    console.error('获取域名列表失败:', error);
    if (error?.message?.includes('not exist') || error?.code === 'ResourceNotFound') {
      console.log('domains 集合不存在，请先手动创建');
    }
  } finally {
    isLoading.value = false;
  }
}

// 加载服务商列表
async function loadProviders() {
  isLoadingProviders.value = true;
  try {
    // 只获取需要的字段，不返回 apiSecret
    const result = await db.collection('dns_providers')
      .field({ provider: true, providerName: true, apiKey: true })
      .orderBy('createdAt', 'desc')
      .get();
    
    if (result.code) {
      console.error('获取服务商列表失败:', result.message);
      return;
    }
    
    providers.value = result.data || [];
  } catch (error: any) {
    console.error('获取服务商列表失败:', error);
  } finally {
    isLoadingProviders.value = false;
  }
}

// 打开添加弹窗
async function openAddModal() {
  // 先加载服务商列表
  await loadProviders();
  showAddModal.value = true;
}

// 查看域名详情
function viewDomain(domain: Domain) {
  alert(`查看域名: ${domain.name}`);
}

// 续期证书 - 打开兑换码核销弹窗
function renewCert(domain: Domain) {
  currentRenewDomain.value = domain;
  exchangeModalTitle.value = '证书续期';
  showExchangeModal.value = true;
}

// 打开兑换码弹窗（通用）
function openExchangeModal(title: string) {
  exchangeModalTitle.value = title;
  currentRenewDomain.value = null;
  showExchangeModal.value = true;
}

// 兑换码核销成功
function handleExchangeSuccess(result: any) {
  // 刷新用户权益信息
  loadUserRights();

  // 根据场景显示不同的成功提示
  if (currentRenewDomain.value) {
    // 续期场景
    alert(`兑换成功！域名 ${currentRenewDomain.value?.name} 已续期`);
  } else {
    // 领取会员场景
    alert('领取会员成功！');
  }

  currentRenewDomain.value = null;
}

// 加载用户权益信息
async function loadUserRights() {
  try {
    const { data } = await db.collection('user')
      .limit(1)
      .get();
    
    if (data && data.length > 0) {
      // 更新当前用户权益信息
      if (currentUser.value) {
        currentUser.value.rights = data[0].rights;
      }
    }
  } catch (error) {
    console.error('加载用户权益失败:', error);
  }
}

// 获取状态图标背景色
function getStatusIconClass(status: string): string {
  switch (status) {
    case 'active':
      return 'bg-green-100';
    case 'expiring':
      return 'bg-amber-100';
    case 'expired':
      return 'bg-red-100';
    default:
      return 'bg-gray-100';
  }
}

// 获取状态图标文字色
function getStatusTextClass(status: string): string {
  switch (status) {
    case 'active':
      return 'text-green-600';
    case 'expiring':
      return 'text-amber-600';
    case 'expired':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
}

// 删除域名
async function deleteDomain(id: string) {
  if (!confirm("确定要删除这个域名的托管吗？")) return;
  
  try {
    const result = await db.collection('domain').doc(id).remove();
    if (result.code) {
      alert('删除失败: ' + result.message);
      return;
    }
    await loadDomains();
  } catch (error) {
    console.error('删除域名失败:', error);
    alert('删除失败，请稍后重试');
  }
}

// 关闭弹窗
function closeModal() {
  showAddModal.value = false;
  formData.value = {
    name: "",
    providerId: "",
  };
}

// 提交表单
async function handleSubmit() {
  if (hostedCount.value >= maxLimit.value) {
    alert("已达到最大托管数量限制");
    return;
  }
  
  if (!formData.value.providerId) {
    alert("请选择 DNS 服务商");
    return;
  }
  
  isSubmitting.value = true;
  
  try {
    // 获取选中的服务商信息
    const selectedProvider = providers.value.find(p => p._id === formData.value.providerId);
    const providerName = selectedProvider?.providerName || getProviderLabel(selectedProvider?.provider || '');
    
    const newDomain = {
      name: formData.value.name,
      providerId: formData.value.providerId,
      providerName: providerName,
      status: 'active',
      certExpiry: new Date('2000-01-01'),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    const result = await db.collection('domain').add(newDomain);
    
    if (result.code) {
      alert('添加失败: ' + result.message);
      return;
    }
    
    await loadDomains();
    closeModal();
  } catch (error) {
    console.error('添加域名失败:', error);
    alert('添加失败，请稍后重试');
  } finally {
    isSubmitting.value = false;
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadDomains();
});
</script>
