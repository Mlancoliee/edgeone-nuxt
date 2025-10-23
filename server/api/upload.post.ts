export default defineEventHandler(async event => {
  // 获取上传文件
  const files = await readMultipartFormData(event);
  if (!files) {
    return { 
      success: false, 
      message: '请上传文件' 
    };
  }
  
  const file = files[0];
  
  // 只允许上传图片
  if (file.type?.startsWith('image/') !== true) {
    return { 
      success: false, 
      message: '请上传图片' 
    };
  }

  // 检查文件大小 (5MB限制)
  if (file.data.length > 5 * 1024 * 1024) {
    return {
      success: false,
      message: '文件大小不能超过5MB'
    };
  }

  // 将文件数据转换为Base64编码
  const base64Data = Buffer.from(file.data).toString('base64');
  const base64Url = `data:${file.type};base64,${base64Data}`;

  // 在实际应用中，这里应该保存文件到存储系统
  // 为演示目的，我们只返回文件信息和Base64 URL
  return { 
    success: true, 
    message: '上传成功', 
    data: {
      name: file.name,
      type: file.type,
      size: file.data.length,
      url: base64Url
    }
  };
});