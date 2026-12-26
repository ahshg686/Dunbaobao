# 墩宝宝原生工程准备

使用 Node 24、npm，在 mobile 文件夹依次执行以下命令。add 仅在各平台工程还没生成时运行。

    npm ci --ignore-scripts
    npm run prepareApp
    npx cap add android
    npx cap add ios
    npm run sync

网页更新后再执行 npm run sync。离线入口由 practice.html 生成，只复制学习资源，不加载远程首页。原生工程和 www 均为本地生成物，若改动原生配置请在生成脚本中保留对应步骤。

- Android 用 Android Studio 打开 android，安装工程所需 SDK 和 JDK，先编译 debug 在手机验证，再由发布人使用自己的签名生成正式 AAB 或 APK。
- iOS 在 Mac 上用 Xcode 打开 ios/App/App.xcodeproj，核对 Team、证书、描述文件，真机验证后再 Archive 并通过 TestFlight 验收。
- com.dunbaobao.study 为拟用标识，需先确认归属。发布前替换默认图标和启动页，核对版本号、隐私说明、年龄分级、商店截图和支持页面。签名与密钥不要提交。
- 验收清单包括断网冷启动、底部安全区、返回键、听力、模拟卷重启续答、文件导出与恢复。系统 WebView 可能需要额外的文件分享与语音插件。本机快照仅限当前应用存储，卸载会丢失。原生壳当前仅用于离线练习，账号同步请在官网使用，浏览器和原生存储相互独立。

## 第十阶段测试

npm run sync 将 Android 英语朗读插件、图标、禁用自动备份设置和本地学习资源写入已生成的工程。请先生成平台工程再同步。Android SDK 需要平台 37.0、Build Tools 36，项目使用 JDK 21。Windows 中文路径可在 android 目录执行以下命令。

    .\gradlew.bat "-Pandroid.overridePathCheck=true" assembleDebug

调试包在 app/build/outputs/apk/debug/app-debug.apk。仅用于测试，签名文件和 APK 不提交到公开源码库。系统朗读依赖本机英语引擎，应用不申请麦克风权限。

### 手机验收步骤

1. iPhone 用 Safari 打开官网学习 App，添加到主屏幕，联网等到离线就绪。安卓安装调试包后从桌面打开。
2. 进入听写与跟读，选择七上第一个单元。用耳机听正常和慢速，遮住原文跟读。完成一组听写，留一道错题。
3. 从错题与计划核对订正日期，进入家长学习周报检查题次。切换飞行模式，关闭后重新打开，确认记录保留。
4. 测试横竖屏、软键盘、底部导航和返回键。恢复联网并确认文件备份可以在另一设备预览，再考虑卸载。原生壳的下载、分享和英语语音仍需真机验收。
