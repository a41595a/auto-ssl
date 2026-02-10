const cloudbase = require('@cloudbase/node-sdk');
const app = cloudbase.init({
  env: process.env.ENV_ID || 'test-4guwai4f6eec0cef',
});

exports.main = async (event, context) => {
  console.log('收到获取当前用户请求:', event);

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

  if (!userOpenId) {
    return {
      code: -1,
      message: '用户未登录',
    };
  }

  try {
    const db = app.database();

    // 查询当前用户记录
    const { data: userData } = await db.collection('user')
      .where({ _openid: userOpenId })
      .limit(1)
      .get();

    if (!userData || userData.length === 0) {
      return {
        code: -1,
        message: '未找到用户记录',
      };
    }

    const userRecord = userData[0];
    const rights = userRecord.rights || {};

    const now = new Date();
    let userUpdated = false;

    // 检查是否是 VIP 用户 (vipType=1) 且已过期
    if (rights.vipType === 1 && rights.expireTime) {
      const expireTime = new Date(rights.expireTime);
      
      if (expireTime < now) {
        // VIP 已过期，更新为普通用户
        const newRights = {
          ...rights,
          vipType: 0,
          rightName: '普通用户',
          domainNum: 0,
        };

        await db.collection('user')
          .doc(userRecord._id)
          .update({
            rights: newRights,
            updatedAt: now,
          });

        // 更新内存中的 rights
        rights.vipType = 0;
        rights.rightName = '普通用户';
        rights.domainNum = 0;
        userUpdated = true;

        console.log('VIP已过期，已降级为普通用户:', {
          userId: userOpenId,
          oldExpireTime: rights.expireTime,
        });
      }
    }

    // 返回完整的用户信息
    return {
      code: 0,
      message: '获取用户信息成功',
      data: {
        user: {
          _id: userRecord._id,
          username: userRecord.username || '',
          email: userRecord.email || '',
          rights: {
            vipType: rights.vipType || 0,
            rightName: rights.rightName || '普通用户',
            expireTime: rights.expireTime || null,
            domainNum: rights.domainNum || 0,
          },
          createdAt: userRecord.createdAt,
          updatedAt: userRecord.updatedAt,
        },
        vipStatus: {
          isVip: rights.vipType === 1,
          isExpired: rights.vipType === 1 && rights.expireTime ? new Date(rights.expireTime) < now : false,
          updated: userUpdated,
        }
      },
    };

  } catch (error) {
    console.error('获取当前用户失败:', error);
    return {
      code: -1,
      message: error.message || '获取当前用户失败',
    };
  }
};
