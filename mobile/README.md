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
