# EasyClip 快速启动指南

## 前置要求

- Node.js 22+ 已安装 ✅
- npm 10+ 已安装 ✅
- Xcode（iOS 开发）或 Android Studio（Android 开发）
- iOS 模拟器或 Android 模拟器（或真机）

## 1. 启动服务端

服务端负责解析 ChatGPT/Gemini 分享链接。

```bash
cd /Users/rayman/app/EasyClip
npm run server
```

服务端将运行在 **http://localhost:3002**

验证服务端：
```bash
curl http://localhost:3002/api/health
# 应该返回: {"status":"ok","timestamp":"..."}
```

## 2. 构建移动端 Development Build

**重要**：由于使用了 Share Extension（expo-share-intent），必须使用 Development Build，不能用 Expo Go。

### iOS

```bash
cd /Users/rayman/app/EasyClip/app

# 1. 生成原生项目
npx expo prebuild --clean

# 2. 安装 iOS 依赖
cd ios && pod install && cd ..

# 3. 在模拟器中运行
npx expo run:ios
```

### Android

```bash
cd /Users/rayman/app/EasyClip/app

# 1. 生成原生项目
npx expo prebuild --clean

# 2. 在模拟器/真机中运行
npx expo run:android
```

## 3. 测试完整流程

### 方式 1：手动输入分享链接（开发测试）

由于 Share Extension 在模拟器中可能不完全可用，可以先修改代码手动测试：

1. 在 `app/app/index.tsx` 中临时添加一个测试按钮：

```typescript
import { TouchableOpacity, Text } from 'react-native';

// 在 HomeScreen 下方添加
<TouchableOpacity
  onPress={() => {
    router.push({
      pathname: '/import',
      params: { url: 'https://chatgpt.com/share/69e8dd58-8658-83ea-9868-2c1cd723c576' }
    });
  }}
  style={{ padding: 20, backgroundColor: '#007aff', margin: 20, borderRadius: 10 }}
>
  <Text style={{ color: 'white', textAlign: 'center' }}>测试导入 ChatGPT 对话</Text>
</TouchableOpacity>
```

2. 点击按钮测试导入流程

### 方式 2：真机测试 Share Extension

1. 在真机上安装 Development Build
2. 在 Safari 打开 ChatGPT 分享链接
3. 点击分享按钮
4. 选择"爱截图"
5. 验证 App 接收并解析链接

## 4. 验证各个功能

### ✅ 服务端解析
```bash
curl -X POST http://localhost:3002/api/parse \
  -H "Content-Type: application/json" \
  -d '{"url":"https://chatgpt.com/share/69e8dd58-8658-83ea-9868-2c1cd723c576"}'
```

应该返回完整的对话 JSON。

### ✅ 移动端流程
1. **首页**：显示历史对话列表（初始为空）
2. **导入**：解析分享链接，显示加载动画
3. **编辑器**：
   - 显示消息列表
   - 勾选要包含的消息
   - 选择主题（浅色/深色）
   - 点击"生成截图"
4. **导出**：
   - 预览截图
   - 保存到相册
   - 分享

## 常见问题

### Q1: 服务端启动失败，端口被占用
**A**: 修改 `server/src/config.ts` 中的端口号：
```typescript
port: parseInt(process.env.PORT || '3003', 10),
```

### Q2: App 无法连接服务端
**A**: 确保：
1. 服务端正在运行（`npm run server`）
2. 如果在真机测试，修改 `app/src/services/api.ts` 中的 API 地址为你的电脑 IP：
```typescript
const DEV_API_URL = 'http://192.168.x.x:3002/api';
```

### Q3: Share Extension 不显示
**A**: Share Extension 只在 Development Build 中可用，Expo Go 不支持。必须运行 `npx expo run:ios/android`。

### Q4: 依赖安装失败
**A**: 使用 `--legacy-peer-deps`：
```bash
npm install --legacy-peer-deps
```

### Q5: Playwright 浏览器未安装
**A**: 运行：
```bash
npx playwright install chromium
```

### Q6: iOS 构建失败
**A**: 确保：
1. Xcode 已安装
2. 运行 `cd ios && pod install`
3. 清理缓存：`npx expo prebuild --clean`

## 开发模式

### 同时启动前后端
```bash
cd /Users/rayman/app/EasyClip
npm run dev
```

这会并行启动：
- 服务端（http://localhost:3002）
- 移动端（Expo Dev Server）

### 查看日志
- 服务端日志：直接在终端查看
- 移动端日志：在 Expo Dev Tools 或 Xcode/Android Studio 中查看

## 下一步优化

1. **Gemini 解析器调试**：使用可访问的 Gemini 分享链接测试并调整 DOM 选择器
2. **错误处理优化**：添加更友好的错误提示
3. **性能优化**：长对话的截图生成可能较慢，考虑分段渲染
4. **UI 优化**：添加更多动画和交互反馈
5. **测试**：编写单元测试和集成测试

## 生产部署

### 服务端
1. 部署到云服务器（AWS、阿里云等）
2. 配置环境变量
3. 使用 PM2 或 Docker 管理进程
4. 配置 HTTPS

### 移动端
1. 修改 `app/src/services/api.ts` 中的生产 API 地址
2. 构建生产版本：
   ```bash
   eas build --platform ios
   eas build --platform android
   ```
3. 提交到 App Store / Google Play

## 技术支持

- 查看详细实施计划：`/Users/rayman/.claude/plans/luminous-herding-yao.md`
- 查看项目总结：`/Users/rayman/app/EasyClip/PROJECT_SUMMARY.md`
- Expo 文档：https://docs.expo.dev/
- React Native 文档：https://reactnative.dev/
