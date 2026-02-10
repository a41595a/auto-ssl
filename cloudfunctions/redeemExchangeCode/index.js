const cloudbase = require('@cloudbase/node-sdk');
const app = cloudbase.init({
  env: process.env.ENV_ID || 'test-4guwai4f6eec0cef',
});

exports.main = async (event, context) => {
  console.log('收到兑换码核销请求:', event);

  // 尝试多种方式获取用户ID
  let userOpenId = '';
  
  // 方式1: 从 context 中获取（Web 应用）
  if (context.userInfo) {
    userOpenId = context.userInfo.uid || context.userInfo.uuid || context.userInfo.openId || '';
  }
  
  // 方式2: 从 authContext 获取
  if (!userOpenId && context.authContext) {
    userOpenId = context.authContext.uid || context.authContext.openId || '';
  }
  
  // 方式3: 使用 SDK 的 auth 方法获取
  if (!userOpenId) {
    try {
      const auth = app.auth();
      const userInfo = await auth.getUserInfo();
      userOpenId = userInfo?.uid || userInfo?.uuid || userInfo?.openId || '';
    } catch (e) {
      console.log('SDK auth 获取用户信息失败:', e.message);
    }
  }

  try {
    const { code, action = 'query', userId } = event;
    
    // 优先使用传入的 userId，否则使用 context 中的
    const currentUserId = userId || userOpenId || 'anonymous';

    // 验证参数
    if (!code || code.trim().length === 0) {
      return {
        code: -1,
        message: '请输入兑换码',
      };
    }

    const db = app.database();
    const exchangeCode = code.trim().toUpperCase();

    // 查询兑换码
    const { data: codeData } = await db.collection('exchange')
      .where({ code: exchangeCode })
      .limit(1)
      .get();

    // 未查询到兑换码
    if (!codeData || codeData.length === 0) {
      return {
        code: -1,
        message: '未查询到兑换码',
        data: {
          status: 'not_found',
        },
      };
    }

    const exchangeRecord = codeData[0];

    // 检查是否已使用
    if (exchangeRecord.used) {
      return {
        code: 0,
        message: '兑换码已使用',
        data: {
          status: 'used',
          code: exchangeCode,
          usedAt: exchangeRecord.usedAt,
          usedBy: exchangeRecord.usedBy,
          duration: exchangeRecord.duration,
        },
      };
    }

    // 如果只是查询，返回未使用状态
    if (action === 'query') {
      return {
        code: 0,
        message: '查询成功',
        data: {
          status: 'unused',
          code: exchangeCode,
          duration: exchangeRecord.duration,
          createdAt: exchangeRecord.createdAt,
        },
      };
    }

    // 执行兑换操作
    if (action === 'redeem') {
      // 1. 查询当前用户的 user 记录（以 _openid 为条件）
      const { data: userData } = await db.collection('user')
        .where({ _openid: currentUserId })
        .limit(1)
        .get();

      const now = new Date();
      const monthsToAdd = exchangeRecord.duration || 1; // 直接取兑换码的 duration 作为月数

      // 2. 计算新的过期时间
      let newExpireTime;
      const userRecord = (userData && userData.length > 0) ? userData[0] : null;
      const currentRights = userRecord?.rights || {};
      
      // 检查当前用户是否已经是会员用户（vipType=1）
      const isCurrentVip = currentRights.vipType === 1;
      const currentExpireTime = currentRights.expireTime;
      
      if (isCurrentVip && currentExpireTime) {
        // 如果当前用户已经是会员用户，则把 duration 加到 expireTime 上
        newExpireTime = new Date(currentExpireTime);
        newExpireTime.setMonth(newExpireTime.getMonth() + monthsToAdd);
      } else {
        // 如果用户是普通用户，则 expireTime = 当前时间 + duration
        newExpireTime = new Date(now);
        newExpireTime.setMonth(newExpireTime.getMonth() + monthsToAdd);
      }

      // 3. 更新兑换码状态为已使用
      await db.collection('exchange')
        .doc(exchangeRecord._id)
        .update({
          used: true,
          usedAt: now,
          usedBy: currentUserId,
        });

      // 4. 更新或创建用户记录
      // domainNum 固定为 3
      const newRights = {
        vipType: 1,
        rightName: '会员用户',
        domainNum: 3,
        expireTime: newExpireTime,
      };

      if (userRecord) {
        // 更新现有用户记录
        await db.collection('user')
          .doc(userRecord._id)
          .update({
            rights: newRights,
            updatedAt: now,
          });
      } else {
        // 创建新用户记录
        await db.collection('user').add({
          _openid: currentUserId,
          rights: newRights,
          createdAt: now,
          updatedAt: now,
        });
      }

      console.log('兑换码核销成功:', {
        code: exchangeCode,
        currentUserId,
        isCurrentVip,
        newRights,
      });

      return {
        code: 0,
        message: '兑换成功',
        data: {
          status: 'success',
          code: exchangeCode,
          rights: newRights,
          duration: exchangeRecord.duration,
          monthsAdded: monthsToAdd,
          isExtended: isCurrentVip, // 标记是否是续期
        },
      };
    }

    return {
      code: -1,
      message: '未知操作类型',
    };

  } catch (error) {
    console.error('兑换码核销失败:', error);
    return {
      code: -1,
      message: error.message || '兑换码核销失败',
    };
  }
};
