const cloudbase = require('@cloudbase/node-sdk');
const app = cloudbase.init({
  env: process.env.ENV_ID || 'test-4guwai4f6eec0cef',
});

exports.main = async (event, context) => {
  console.log('收到生成兑换码请求:', event);

  // 获取当前用户信息（所有情况都需要）
  const auth = app.auth();
  const userInfo = await auth.getUserInfo();
  const userOpenId = userInfo?.openId || '';

  console.log('用户信息:', userInfo);

  try {
    const { duration, count = 1 } = event;

    // 验证参数
    if (!duration || duration <= 0) {
      return {
        code: -1,
        message: '参数错误：时长必须大于0',
        openid: userOpenId, // 无论成功失败都返回用户 openid
      };
    }

    // 验证时长是否合法（3、6、12个月）
    if (![3, 6, 12].includes(duration)) {
      return {
        code: -1,
        message: '参数错误：只支持3、6、12个月的时长',
        openid: userOpenId,
      };
    }

    // 验证数量
    if (count <= 0 || count > 100) {
      return {
        code: -1,
        message: '参数错误：生成数量必须在1-100之间',
        openid: userOpenId,
      };
    }

    // 生成兑换码
    const db = app.database();
    const generateCode = () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let code = '';
      for (let i = 0; i < 12; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return code;
    };

    const codes = [];
    const maxAttempts = 10;

    // 批量生成兑换码
    for (let i = 0; i < count; i++) {
      let code;
      let isUnique = false;
      let attempts = 0;

      // 尝试生成唯一的兑换码
      while (!isUnique && attempts < maxAttempts) {
        code = generateCode();
        const { data } = await db.collection('exchange').where({ code }).get();
        if (data.length === 0) {
          isUnique = true;
        }
        attempts++;
      }

      if (!isUnique) {
        console.error(`第 ${i + 1} 个兑换码生成失败`);
        continue; // 跳过失败的，继续生成其他的
      }

      codes.push({
        code,
        used: false, // 是否已使用，默认为 false
      });

      // 保存到数据库
      const now = new Date();
      await db.collection('exchange').add({
        code,
        duration,
        used: false, // 是否已使用字段，默认为 false
        createdAt: now,
        _openid: userInfo.openId, // 记录创建者
      });
    }

    console.log('成功生成兑换码数量:', codes.length, '总请求数量:', count, '时长:', duration);

    if (codes.length === 0) {
      return {
        code: -1,
        message: '生成兑换码失败，请重试',
        openid: userOpenId,
      };
    }

    return {
      code: 0,
      message: `成功生成 ${codes.length} 个兑换码`,
      data: {
        openid: userOpenId, // 当前用户的 _openid
        codes, // 包含 code 和 used 字段的兑换码列表
        duration,
        count: codes.length,
      },
    };
  } catch (error) {
    console.error('生成兑换码失败:', error);
    return {
      code: -1,
      message: error.message || '生成兑换码失败',
      openid: userOpenId, // 异常情况也返回用户 openid
    };
  }
};
