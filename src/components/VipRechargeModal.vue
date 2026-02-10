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
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/>
          </svg>
        </div>
        <h2 class="text-xl font-bold text-[#1a1a1a]">升级会员</h2>
        <p class="mt-1 text-sm text-gray-500">开通会员即可续期证书</p>
      </div>

      <!-- 加载状态 -->
      <div v-if="isLoading" class="flex items-center justify-center py-8">
        <div class="flex flex-col items-center">
          <div class="h-8 w-8 animate-spin rounded-full border-4 border-[#e5e5e5] border-t-[#2563eb]"></div>
          <p class="mt-3 text-sm text-gray-500">加载中...</p>
        </div>
      </div>

      <!-- 会员套餐 -->
      <div v-else-if="plans.length > 0" class="space-y-3">
        <div
          v-for="plan in plans"
          :key="plan.id"
          @click="selectedPlan = plan.id"
          class="relative cursor-pointer rounded-xl border-2 p-4 transition-all"
          :class="selectedPlan === plan.id ? 'border-[#2563eb] bg-blue-50' : 'border-gray-200 hover:border-gray-300'"
        >
          <!-- 折扣标签（如果 discount 不是 10 才显示） -->
          <div v-if="plan.discount && plan.discount !== 10" class="absolute -top-2 right-4 rounded-full bg-red-500 px-2 py-0.5 text-xs font-medium text-white">
            {{ plan.discount }}折
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <!-- 选中状态 -->
              <div class="flex h-5 w-5 items-center justify-center rounded-full border-2" :class="selectedPlan === plan.id ? 'border-[#2563eb] bg-[#2563eb]' : 'border-gray-300'">
                <svg v-if="selectedPlan === plan.id" class="h-3 w-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
                </svg>
              </div>

              <div>
                <p class="font-medium text-[#1a1a1a]">{{ plan.duration }}</p>
                <p class="text-xs text-gray-500">可管理 {{ plan.domainNum }} 个域名</p>
                <p class="text-xs text-amber-600">{{ plan.monthlyPrice }}</p>
              </div>
            </div>

            <div class="text-right">
              <p class="text-lg font-bold text-[#2563eb]">¥{{ plan.price }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 错误状态 -->
      <div v-else class="rounded-lg border border-red-200 bg-red-50 px-4 py-6 text-center">
        <p class="text-sm text-red-600">加载会员信息失败</p>
        <button @click="loadVipBenefit" class="mt-2 text-sm text-[#2563eb] hover:underline">重试</button>
      </div>

      <!-- 支付按钮 -->
      <button
        v-if="plans.length > 0"
        @click="handlePay"
        :disabled="!selectedPlan || isPaying"
        class="mt-6 w-full rounded-xl bg-gradient-to-r from-[#2563eb] to-blue-600 py-3.5 text-sm font-medium text-white transition-all hover:from-blue-600 hover:to-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span v-if="isPaying" class="flex items-center justify-center gap-2">
          <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
          </svg>
          支付中...
        </span>
        <span v-else>
          立即支付 ¥{{ selectedPlanPrice }}
        </span>
      </button>

      <!-- 关闭按钮 -->
      <button
        @click="close"
        class="mt-3 w-full rounded-xl py-3 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-50"
      >
        取消
      </button>

      <!-- 提示 -->
      <p class="mt-4 text-center text-xs text-gray-400">
        支付即表示同意《会员服务协议》
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { db } from '../utils/cloudbase';

interface Plan {
  id: string;
  price: number;
  duration: string;
  monthlyPrice: string;
  domainNum: number;
  discount?: number;
}

const props = defineProps<{
  visible: boolean;
}>();

const emit = defineEmits<{
  close: [];
  success: [planId: string];
}>();

const plans = ref<Plan[]>([]);
const isLoading = ref(false);
const selectedPlan = ref<string>('');
const isPaying = ref(false);

const selectedPlanPrice = computed(() => {
  const plan = plans.value.find(p => p.id === selectedPlan.value);
  return plan?.price.toFixed(1) || '0.0';
});

// 加载 vip-benefit 中 vipType=1 的 sale 数组数据
async function loadVipBenefit() {
  isLoading.value = true;
  try {
    const benefitCollection = db.collection('vip-benefit');
    const { data } = await benefitCollection
      .where({ vipType: 1 })
      .limit(1)
      .get();

    if (data && data.length > 0) {
      const benefit = data[0];
      console.log('加载到 VIP 权益:', benefit);

      // 读取 sale 数组
      const saleList = benefit.sale || [];

      if (saleList.length > 0) {
        // 根据 sale 数组生成套餐
        plans.value = saleList.map((sale: any, index: number) => {
          const monthNum = sale.monthNum || 3;
          const fee = sale.fee || 0;
          const discount = sale.discount || 10;
          const domainNum = sale.domainNum || 1;

          // 总价直接使用 fee，保留1位小数
          const price = parseFloat(fee.toFixed(1));

          // 计算月均价格：fee / monthNum，保留2位小数
          const monthlyPrice = parseFloat((fee / monthNum).toFixed(2));

          // 生成时长描述
          let duration = '';
          if (monthNum % 12 === 0) {
            duration = `${monthNum / 12}年`;
          } else {
            duration = `${monthNum}个月`;
          }

          return {
            id: `plan_${index}`,
            price: price,
            duration: duration,
            monthlyPrice: `约 ¥${monthlyPrice}/月`,
            domainNum: domainNum,
            discount: discount !== 10 ? discount : undefined,
          };
        });

        // 默认选中第一个套餐
        if (plans.value.length > 0) {
          selectedPlan.value = plans.value[0].id;
        }
      } else {
        console.log('sale 数组为空，使用默认值');
        useDefaultPlans();
      }
    } else {
      console.log('未找到 vipType=1 的权益配置，使用默认值');
      useDefaultPlans();
    }
  } catch (error) {
    console.error('加载 VIP 权益失败:', error);
    useDefaultPlans();
  } finally {
    isLoading.value = false;
  }
}

// 使用默认套餐
function useDefaultPlans() {
  plans.value = [
    {
      id: '3month',
      price: 29.1,
      duration: '3个月',
      monthlyPrice: '约 ¥9.70/月',
      domainNum: 3,
    },
    {
      id: '6month',
      price: 52.4,
      duration: '6个月',
      monthlyPrice: '约 ¥8.70/月',
      domainNum: 3,
      discount: 9,
    },
    {
      id: '1year',
      price: 93.1,
      duration: '1年',
      monthlyPrice: '约 ¥7.80/月',
      domainNum: 3,
      discount: 8,
    },
  ];
  selectedPlan.value = '3month';
}

// 监听弹窗显示状态，显示时加载数据
watch(() => props.visible, (newVal) => {
  if (newVal) {
    loadVipBenefit();
  }
});

function close() {
  selectedPlan.value = '';
  isPaying.value = false;
  emit('close');
}

async function handlePay() {
  if (!selectedPlan.value || plans.value.length === 0) return;

  isPaying.value = true;

  // 模拟支付流程
  await new Promise(resolve => setTimeout(resolve, 1500));

  isPaying.value = false;
  emit('success', selectedPlan.value);
  close();
}
</script>
