---
title: "Clash机场完整指南：从Mihomo内核演进、YAML规则体系到订阅安全管理"
description: "系统解析Clash与Mihomo（Clash.Meta）内核演进、YAML配置与策略组机制、Fake-IP与TUN模式调优、覆写脚本实践及机场订阅安全管理与排错手册。"
slug: "clash-airport-guide"
category: "客户端教程"
tags:
  - "Clash"
  - "Mihomo"
  - "YAML规则"
  - "TUN模式"
  - "Fake-IP"
  - "订阅安全"
author: "节点地图编辑部"
pubDate: "2026-12-04"
updatedDate: "2026-12-04"
keywords:
  - "Clash机场教程"
  - "Mihomo内核配置"
  - "Clash Verge Rev"
  - "Clash YAML规则"
  - "Fake-IP防DNS泄露"
  - "Clash订阅安全"
relatedPosts:
  - "sing-box-airport-guide"
  - "v2rayn-airport-guide"
  - "shadowrocket-airport-guide"
  - "airport-pricing-value-research"
faq:
  - q: "原版 Clash 已经停止维护，现在应该选择哪个内核和客户端？"
    a: "目前主流且持续迭代的继承内核是 Mihomo（原 Clash.Meta），它兼容原版 Clash 的大部分 YAML 语法，同时完整支持 VLESS Reality、Hysteria2、TUIC v5、AnyTLS 与 MRS 二进制规则集。桌面端可优先考虑集成 Mihomo 内核的开源客户端，如 Clash Verge Rev、Clash Nyanpasu、Mihomo Party 或 FlClash。"
  - q: "Clash 的系统代理模式和 TUN 模式有什么本质区别？"
    a: "系统代理仅通过修改操作系统的 HTTP/SOCKS5 代理设置来接管遵守系统代理规范的浏览器和应用，对 UDP 流量、命令行工具、部分游戏和 UWP 应用无效；TUN 模式则会在操作系统层创建一张虚拟网卡，接管绝大多数 TCP/UDP 三层数据包，实现接近全局透明代理的效果。"
  - q: "为什么开启 Fake-IP 模式后，局域网设备或部分国内软件出现异常？"
    a: "Fake-IP 会将域名快速映射为 198.18.0.0/16 等保留段内的虚拟 IP，部分依赖真实解析结果的应用（如 NTP 校时、STUN 联机、企业内网认证、本地 NAS 或微信/QQ 的部分组件）可能因此异常。解决方法是在 dns.fake-ip-filter 中将这些域名加入真实解析白名单。"
  - q: "使用第三方在线订阅转换网站把机场链接转成 Clash 配置安全吗？"
    a: "存在明显隐私与凭证泄露风险。在线转换服务器会完整接收你的机场订阅 URL、节点密钥及用户 Token，若后端开启日志记录或被入侵，可能导致订阅被盗刷。优先使用机场原生提供的 Mihomo/Clash 订阅，或使用支持多协议直接解析的客户端，必要时在本地或私有服务器自建转换服务。"
  - q: "机场订阅每次更新都会覆盖我手动修改的 YAML 规则，怎么办？"
    a: "不要直接编辑下载下来的原始配置文件，而应使用客户端自带的“配置覆写（Override / Merge）”或 JavaScript 扩展脚本功能。将自定义 DNS、规则前置项（prepend-rules）和节点过滤逻辑写入覆写层，订阅更新后客户端会自动重新合并，既保留最新节点，又不丢失个人规则。"
references:
  - title: "MetaCubeX / Mihomo 官方文档（配置规范与规则引擎）"
    url: "https://wiki.metacubex.one/"
    grade: "A"
  - title: "Clash Verge Rev 官方开源仓库与发行说明"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
    grade: "A"
  - title: "RFC 6890: Special-Purpose IP Address Registries（198.18.0.0/15 基准测试网段规范）"
    url: "https://datatracker.ietf.org/doc/html/rfc6890"
    grade: "A"
  - title: "RFC 8484: DNS Queries over HTTPS (DoH)"
    url: "https://datatracker.ietf.org/doc/html/rfc8484"
    grade: "A"
  - title: "节点地图客户端专题：Clash / Mihomo 生态资料库"
    url: "https://jiedianmap.top/clients/clash/"
    grade: "B"
evidence: "A/B/E（公开技术文档、成本模型与编辑部研究分析）"
draft: false
featured: true
---

在桌面端（Windows、macOS、Linux）以及软路由（OpenWrt）环境中，Clash 生态长期扮演着“事实标准”的角色。尽管原版 Clash 闭源与开源内核早已停止更新，但以 **Mihomo（原 Clash.Meta）** 为核心的现代分支不仅无缝承接了原有的 YAML 配置心智，还围绕新一代传输协议、域名嗅探、二进制规则集与防 DNS 泄露架构完成了全面重构。

对于普通机场用户而言，把订阅链接粘贴进客户端并点击“连接”只需要三十秒；但真正决定长期体验的，是你是否理解配置文件背后的调度逻辑——为什么某些站点总是误走代理消耗高倍率流量、为什么开启 TUN 模式后本地开发环境突然断连、为什么第三方在线订阅转换暗藏订阅被盗刷的隐患。本文作为 [Clash 客户端专题](/clients/clash/) 的深度技术指南，将从内核演进、YAML 规则体系、DNS 与 Fake-IP 原理、TUN 虚拟网卡调优、覆写与订阅安全管理以及高频故障排查六个维度，为你构建一套完整、可复用的知识框架。

---

## 一、从原版 Clash 到 Mihomo：内核演进与生态版图

许多新手在搜索教程时，常常被 Clash、Clash for Windows（CFW）、ClashX、Clash.Meta、Mihomo、Clash Verge Rev 等名词搞得一头雾水。要理清这些概念，最有效的方法是将 **“内核（Core）”** 与 **“图形外壳（GUI Client）”** 严格区分开来。

### 1. 内核与外壳的解耦关系

代理软件的运行由两层构成：

- **底层内核（Core）**：负责真正的网络监听、协议加密解密、DNS 解析、路由规则匹配、策略组健康检查以及 TUN 虚拟网卡数据包转发。内核通常是一个无界面的命令行二进制程序。
- **图形外壳（GUI）**：负责提供可视化界面，替用户管理订阅链接、编辑配置覆写、调用系统代理接口、展示实时流量与连接日志，并在后台拉起或通过 RESTful API 控制内核。

原版 Clash 内核（Go 语言编写）确立了以单一 YAML 文件驱动全局路由的范式，随后衍生出早期的桌面外壳（如 CFW、ClashX）。然而，随着原版项目全面归档停更，原版内核停留在仅支持 Shadowsocks、VMess、Trojan 等传统协议的阶段，无法适配如今机场广泛部署的新一代协议，也缺乏完善的域名嗅探与防污染能力。

### 2. Mihomo（Clash.Meta）的核心技术突破

社区在原版基础上分叉并持续演进的 **Clash.Meta**，后来正式更名为 **Mihomo**。它几乎成为当下所有活跃 Clash 系客户端的默认内核。相比旧版内核，Mihomo 带来了五项关键进化：

1. **现代协议全覆盖**：原生支持 VLESS（含 XTLS-Vision 与 Reality）、Hysteria / Hysteria2、TUIC v5、WireGuard、SSH 以及近年兴起的轻量级 TLS 代理协议，无需再借助外部插件或中转。
2. **协议嗅探（Sniffer）能力**：即便客户端收到的是纯 IP 连接请求（例如某些客户端直接通过 IP 连接服务器，或未经过本地 DNS 域名解析），Mihomo 也能通过读取 TLS ClientHello 中的 SNI 字段或 HTTP Host 头，反向还原出真实域名，从而让基于域名的分流规则重新生效。
3. **MRS 二进制规则集**：传统 `rule-providers` 往往需要加载数万行纯文本域名或 CIDR 列表，导致内存占用飙升、启动解析缓慢。Mihomo 引入的 `.mrs`（Mihomo Rule Set）采用编译后的紧凑数据结构，在保持同等规则规模的前提下大幅降低内存开销与匹配延迟。
4. **链式代理原生化（`dialer-proxy`）**：相比老旧且局限性明显的 `relay` 策略组，Mihomo 允许直接在单个出站节点配置 `dialer-proxy` 字段，将某一策略组或落地节点作为前置跳板，实现精细化的“中转节点 + 静态住宅落地 IP”双跳链路。
5. **更严谨的 DNS 路由控制**：引入 `respect-rules`、`proxy-server-nameserver` 与 `nameserver-policy` 等机制，允许 DNS 查询本身遵循分流规则，从根本上解决“国内域名被境外 DNS 解析到绕路节点”或“节点域名解析陷入死循环”的经典顽疾。

### 3. 主流 Mihomo 系图形客户端横向对比

在选择图形外壳时，应重点关注项目是否开源、更新是否活跃、是否支持服务模式（免提权开启 TUN）以及配置覆写能力是否完善。下表整理了当前各平台主流客户端的技术特征：

| 客户端名称 | 支持平台 | 核心特点与定位 | 配置覆写能力 | 典型适用人群 |
| --- | --- | --- | --- | --- |
| **Clash Verge Rev** | Windows / macOS / Linux | 界面现代，基于 Tauri 架构内存占用较低，内置系统服务安装器，社区维护活跃 | 支持 Merge（YAML 合并）与 JavaScript 脚本覆写 | 绝大多数桌面端用户的首选 |
| **Clash Nyanpasu** | Windows / macOS / Linux | 同样源于 Verge 分支，支持多内核切换（含 Mihomo 等），界面高度可定制 | 支持链式覆写与可视化规则编辑 | 喜欢高度定制与多内核对比的进阶用户 |
| **Mihomo Party** | Windows / macOS / Linux | 基于 Electron，内置丰富的开箱即用功能（如内置覆写模板、连接详情增强） | 支持 YAML 与 JS 覆写，交互引导较友好 | 希望减少手动改配置的桌面用户 |
| **FlClash** | Windows / macOS / Linux / Android | 基于 Flutter 的跨平台设计，一套 UI 逻辑覆盖桌面与移动端 | 支持基础规则附加与策略组操作 | 追求多端体验一致的跨设备用户 |
| **Stash / Shadowrocket 对比** | iOS / macOS | Stash 为 iOS 端深度兼容 Clash YAML 规范的商业客户端，支持脚本与覆写 | 完整支持 YAML 覆写与重写规则 | iOS 生态重度 Clash 配置用户 |
| **OpenClash / Nikki** | OpenWrt 软路由 | 运行于路由器网关层，为局域网所有终端提供透明代理（TProxy / TUN） | 支持面板覆写与自定义脚本 | 家庭/工作室全屋旁路由或主路由部署 |

> 延伸阅读：如果你在多内核生态之间犹豫，可以参考 [sing-box 机场完整指南](/articles/sing-box-airport-guide/) 与 [V2RayN 机场完整指南](/articles/v2rayn-airport-guide/)，或前往 [客户端横向对比工具](/tools/compare/) 查看不同客户端在协议兼容性与资源占用上的差异。

---

## 二、深入理解 Clash/Mihomo 的 YAML 配置体系

打开任意一份机场下发的 Clash 订阅文件，本质上都是一份结构化的 YAML 文档。YAML 对缩进（严格使用空格，禁止混用 Tab）和层级极其敏感。理解它的七大核心区块，你就掌握了排查 90% 配置问题的钥匙。

### 1. 配置文件的七大顶层区块

一份完整的 Mihomo 配置文件通常按以下逻辑自上而下组织：

1. **基础运行参数**：如 `mixed-port: 7890`（同时监听 HTTP 与 SOCKS5 混合端口）、`allow-lan: false`（是否允许局域网其他设备连接）、`mode: rule`（运行模式：`rule` 规则分流 / `global` 全局代理 / `direct` 全局直连）、`log-level: info`、`ipv6: false`。
2. **DNS 模块（`dns:`）**：定义本地 DNS 监听端口、增强模式（`fake-ip` 或 `redir-host`）、上游加密 DNS 服务器以及域名分流解析策略。
3. **虚拟网卡与嗅探模块（`tun:` 与 `sniffer:`）**：控制三层虚拟网卡的协议栈、路由表接管策略以及流量协议嗅探规则。
4. **出站节点列表（`proxies:`）**：存放机场下发的具体代理服务器参数（协议类型、服务器地址、端口、加密方式、UUID/密码、TLS/Reality 参数等）。
5. **策略组（`proxy-groups:`）**：将多个节点按地区、用途或测速结果编组，构成规则匹配后的目标出口。
6. **外部规则集与节点集（`rule-providers:` / `proxy-providers:`）**：引用远程或本地的独立规则文件（如 `.mrs` 或 `.yaml`），避免主配置文件过于臃肿。
7. **分流规则表（`rules:`）**：决定每一条网络连接究竟走 `DIRECT`（直连）、`REJECT`（拦截）还是某个策略组。

### 2. 策略组（Proxy Groups）的调度逻辑

很多用户以为策略组只是“把节点按地区分组”，其实不同 `type` 决定了流量在后台如何自动切换与容灾：

- **`select`（手动选择）**：完全由用户在界面手动指定出口，最常用于总出口（如 `🚀 节点选择`）或特定服务组（如 `🤖 AI 服务`、`📺 流媒体`），以保证出口 IP 稳定，防止账号因 IP 频繁漂移触发风控。
- **`url-test`（自动测速择优）**：内核会按照 `interval`（例如 300 秒）定期向 `url`（如 `http://www.gstatic.com/generate_204`）发起轻量级 HTTP 探测，自动选择延迟最低的节点。关键参数是 `tolerance`（容差，单位毫秒，建议设为 50–100ms），只有当新节点延迟比当前节点低超过容差值时才切换，避免连接在两个延迟相近的节点之间反复抖动导致断流。
- **`fallback`（故障转移）**：严格按照节点列表顺序使用第一个健康节点，只有当首选节点探测超时或失败时才按顺序切换至备用节点。非常适合“主用稳定低倍率节点 + 备用高防节点”的场景。
- **`load-balance`（负载均衡）**：将并发请求分散到多个节点上。需特别注意策略参数：`consistent-hashing`（按目标域名或源 IP 哈希绑定同一节点）比 `round-robin`（轮询）更安全，后者极易导致同一网站的登录态在不同出口 IP 间跳变而被踢出或封号。

### 3. 规则引擎的匹配优先级与 `no-resolve` 机制

Mihomo 匹配 `rules:` 时严格遵循 **“自上而下，首次命中即终止（First Match Wins）”** 原则。这意味着：

- **精确规则必须在泛化规则之前**：单域名规则（`DOMAIN`）和后缀规则（`DOMAIN-SUFFIX`）应放在关键词规则（`DOMAIN-KEYWORD`）之前；所有域名规则一般应放在 IP 规则（`IP-CIDR`、`GEOIP`）之前；兜底规则 `MATCH,🚀 节点选择` 必须位于最后一行。
- **`no-resolve` 的关键作用**：当规则表里出现 `IP-CIDR` 或 `GEOIP` 时，如果当前请求只携带了域名（例如浏览器访问 `example.com`），内核为了判断该域名是否属于某个 IP 段，**默认会先发起一次本地 DNS 解析**。如果该域名是被污染或仅应由远程节点解析的境外站点，在匹配阶段提前触发本地 DNS 解析就会导致 **DNS 泄露** 或 **解析延迟卡顿**。给 IP 类规则加上 `no-resolve` 参数（如 `GEOIP,CN,DIRECT,no-resolve`），内核就会在域名请求阶段跳过该条规则，仅当请求本身是纯 IP 连接或已存在解析结果时才进行判断。

### 4. 精简可复用的现代 Mihomo 核心配置示例

以下片段展示了 Mihomo 中规范的 `sniffer`、`rule-providers`（MRS 格式）与分层策略组写法，可作为理解覆写脚本的对照基准：

```yaml
mixed-port: 7890
allow-lan: false
mode: rule
log-level: warning
unified-delay: true          # 消除 TLS 握手偏差，统一测速基准
tcp-concurrent: true         # 并发尝试多 IP 建连，降低首包延迟
find-process-mode: strict    # 精确匹配进程名，减少桌面端误判

sniffer:
  enable: true
  parse-pure-ip: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]
  skip-domain:
    - "Mijia Cloud"
    - "+.push.apple.com"

rule-providers:
  private_domain:
    type: http
    behavior: domain
    format: mrs
    path: ./ruleset/private_domain.mrs
    url: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/private.mrs"
    interval: 86400
  cn_domain:
    type: http
    behavior: domain
    format: mrs
    path: ./ruleset/cn_domain.mrs
    url: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/cn.mrs"
    interval: 86400
  cn_ip:
    type: http
    behavior: ipcidr
    format: mrs
    path: ./ruleset/cn_ip.mrs
    url: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geoip/cn.mrs"
    interval: 86400

rules:
  - RULE-SET,private_domain,DIRECT
  - RULE-SET,cn_domain,DIRECT
  - RULE-SET,cn_ip,DIRECT,no-resolve
  - MATCH,🚀 节点选择
```

需要注意，`unified-delay: true` 会将测速计算方式从“含首次 TCP/TLS 握手的耗时”改为“连接建立后的真实往返延迟”，能更客观地反映节点传输质量，避免中转节点因首包握手特征被误判。

---

## 三、DNS 解析机制、Fake-IP 与防泄露深度解析

在所有 Clash 排错案例中，**超过一半的疑难杂症都源于 DNS 配置不当**。要彻底搞懂 Mihomo 的 DNS 模块，必须先理解 `fake-ip` 与 `redir-host` 两种工作模式的底层差异。

### 1. `fake-ip` vs `redir-host`：核心原理对照

当浏览器或操作系统需要访问 `www.google.com` 时，首先会向本地 DNS 服务器发起域名解析请求：

| 对比维度 | `fake-ip` 模式（Mihomo 推荐默认） | `redir-host` 模式（传统映射模式） |
| --- | --- | --- |
| **响应机制** | 收到查询后立即返回一个保留段虚拟 IP（如 `198.18.0.x`），同时在内存中建立“虚拟 IP ↔ 真实域名”的映射表 | 必须先向上游 DNS 查询出真实 IP 并返回给应用，同时记录映射表 |
| **首包延迟** | 极低：无需等待上游 DNS 返回结果，连接请求到达代理内核后再按规则决定本地直连解析或交由远程代理节点解析 | 较高：每次访问新域名都必须等待至少一次上游 DNS 往返 |
| **防 DNS 污染能力** | 极强：境外域名根本不需要在本地拿到真实 IP，直接由远端落地节点解析，天然规避本地投毒与 GeoIP 偏差 | 较依赖上游配置：若上游 DNS 配置不当或未开启加密 DNS，极易拿到污染 IP |
| **典型副作用** | 少数应用会校验返回 IP 是否为公网真实 IP，或直接缓存虚拟 IP 导致关闭代理后失效 | 几乎无应用兼容性副作用，适合部分对虚拟 IP 敏感的企业内网环境 |

根据 RFC 6890，`198.18.0.0/15` 是专门分配给网络基准测试的私有保留地址段，不会与常规公网 IP 冲突，因此成为 `fake-ip-range` 的标准默认值。

### 2. 必须放行的 `fake-ip-filter` 白名单

为了既享受 Fake-IP 的速度与防污染优势，又不影响日常软件与局域网设备，必须在 `dns.fake-ip-filter` 中配置合理的排除列表，让以下几类域名直接返回真实 IP：

- **局域网与本地域名**：`*.lan`、`*.local`、`+.msftconnecttest.com`、`+.msftncsi.com`（Windows 网络连通性检测，若返回 Fake-IP 会导致任务栏网络图标显示“无 Internet 访问”小地球）。
- **时间同步与 STUN 穿透**：`time.*.com`、`ntp.*.com`、`stun.*.*`（确保系统校时与 P2P 语音/联机正常）。
- **国内即时通讯与登录鉴权组件**：部分国内桌面客户端、银行控件以及企业 SSO 认证网关。
- **游戏主机与联机平台**：如 `+.xboxlive.com`、`+.battlenet.com.cn` 等对 NAT 类型敏感的服务。

### 3. 四层 DNS 分工与防泄露设计

Mihomo 的 DNS 配置区分为多个上游字段，很多新手把国内 DNS 和海外 DoH 全部混填在 `nameserver` 里，结果导致国内外解析全面错乱。正确的四层分工如下：

1. **`default-nameserver`**：仅用于解析其他加密 DNS（DoH/DoT）服务器本身的域名（例如把 `dns.alidns.com` 解析为 IP），这里**只能填写纯 IP 形式的 DNS**（如 `223.5.5.5`、`119.29.29.29`）。
2. **`proxy-server-nameserver`**：专门用于解析**机场节点服务器本身的域名**。这项配置极其重要——如果机场节点域名走代理去解析，就会陷入“连接节点前需要解析节点域名，而解析域名又需要连接节点”的死锁。将其独立指定为稳定的国内直连 DNS（如阿里或腾讯 DoH），可彻底杜绝启动断流。
3. **`nameserver`**：默认上游 DNS。若开启了 `respect-rules: true`，Mihomo 会严格按照 `rules` 规则判断域名归属：直连域名走 `direct-nameserver`（国内 DoH），代理域名则通过代理隧道发往海外 DoH（如 `https://1.1.1.1/dns-query` 或 `https://8.8.8.8/dns-query`），真正做到国内网站就近分配国内 CDN、海外网站无本地 DNS 泄露。
4. **`nameserver-policy`**：针对特定域名集（如 `geosite:cn,private`）显式指定国内 DNS，作为最稳妥的精细分流手段。

```yaml
dns:
  enable: true
  listen: 0.0.0.0:1053
  ipv6: false
  respect-rules: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "time.*.com"
    - "ntp.*.com"
    - "stun.*.*"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:
    - https://223.5.5.5/dns-query
    - https://120.53.53.53/dns-query
  nameserver:
    - https://1.1.1.1/dns-query
    - https://8.8.8.8/dns-query
  nameserver-policy:
    "geosite:cn,private":
      - https://223.5.5.5/dns-query
      - https://120.53.53.53/dns-query
```

配置完成后，可通过主流 DNS Leak 测试工具检查：访问海外网站时，DNS 出口应当仅显示当前所选代理节点所在地区或上游海外 DoH 的解析节点，不应出现你本地宽带运营商的 DNS 地址。

---

## 四、系统代理与 TUN 虚拟网卡模式的选择与调优

打开 Clash Verge Rev 等桌面端软件时，主界面通常并列提供两个开关：**系统代理（System Proxy）** 和 **TUN 模式（虚拟网卡模式）**。理解它们的边界，能帮你避开绝大多数“浏览器能上，终端/软件却连不上”的困扰。

### 1. 系统代理的适用边界

系统代理本质上是在 Windows 注册表（Internet Settings）或 macOS 网络偏好设置中写入 `127.0.0.1:7890`。它轻量、无需管理员权限、不修改系统路由表，但在以下场景会失效：

- **命令行与开发工具**：Git（SSH 协议）、curl、Python pip、npm、Go mod、Docker pull 等默认不一定读取系统代理环境变量，必须额外配置 `HTTP_PROXY` / `HTTPS_PROXY` 或对应工具的代理参数。
- **UDP 流量**：HTTP 代理完全不支持 UDP；即便应用支持 SOCKS5，很多游戏、语音软件（Discord 语音频道）和 QUIC 协议仍不会走系统代理。
- **Windows UWP 应用**：微软商店、部分系统内置组件处于沙盒回环隔离状态，默认禁止访问本地 `127.0.0.1` 代理端口（需要通过 Loopback 解除隔离工具放行）。

### 2. TUN 模式底层原理与协议栈选择

开启 TUN 模式后，Mihomo 会在操作系统注册一张虚拟网络接口（Windows 下通常基于 Wintun 驱动，macOS/Linux 基于 utun/tun），并通过修改系统路由表将流量无缝牵引至该虚拟网卡，再由内核统一执行规则分流。

Mihomo 的 `tun.stack` 协议栈支持三种选项：

- **`system`**：使用操作系统原生网络协议栈处理 TCP/UDP，吞吐性能高、内存占用低，但在部分旧版 Windows 或复杂多网卡环境下偶发兼容性问题。
- **`gvisor`**：完全在用户态使用 Google gVisor 网络栈处理数据包，跨平台兼容性最好，隔离性强，但在千兆级高并发下载场景下 CPU 占用略高于 `system`。
- **`mixed`（推荐）**：结合两者之长——TCP 走高性能的 `system` 栈，UDP 走兼容性更好的 `gvisor` 栈，是当前桌面端综合表现最均衡的方案。

```yaml
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-redirect: false
  auto-detect-interface: true
  dns-hijack:
    - any:53
    - tcp://any:53
  strict-route: true
  mtu: 9000
```

**关键参数提醒**：
- **切忌无脑同时开启系统代理与 TUN**：虽然多数客户端允许并存，但在部分软件下可能造成重复代理或回环警告。日常使用若已稳定开启 TUN 模式，建议关闭“系统代理”开关，让流量统一经由虚拟网卡调度。
- **服务模式（Service Mode）**：在 Windows 上，创建虚拟网卡与写入系统路由表需要管理员权限。通过 Clash Verge Rev 等客户端安装后台系统服务，即可避免每次开机弹出 UAC 提权弹窗。

### 3. 与企业 VPN、WSL2、Docker 共存的避坑指南

开发者与职场人士常遇到“一开 TUN，公司内网或 WSL2 就失联”的问题，排查思路非常清晰：

1. **与企业 VPN 共存**：企业 VPN（如 Cisco AnyConnect、FortiClient、WireGuard 内网）同样会接管路由表。最稳妥的方案是在使用企业 VPN 时关闭 TUN，退回“系统代理”模式，并在“系统代理绕过列表（Bypass）”中加入公司内网网段与域名；或者在 `tun.route-exclude-address` 中显式排除公司内网 CIDR。
2. **WSL2 网络互通**：Windows 11 下开启 WSL2 的 `networkingMode=mirrored`（镜像网络模式）并配合 `autoProxy=true` 或开启 Mihomo 的 `allow-lan` + 防火墙放行，可以大幅减少 NAT 模式下 WSL2 无法访问宿主机代理端口的报错。
3. **局域网直连保护**：确保私有网段（`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`）在 `rules` 最顶部命中 `DIRECT`，防止访问本地路由器管理页、NAS 或打印机时被错误路由。

---

## 五、机场订阅导入、配置覆写与安全管理

拥有一套理解透彻的客户端只是第一步，如何安全、优雅地接入机场订阅，才是长期省心的核心。

### 1. 订阅链接的工作机制

当你将机场提供的订阅链接（Subscription URL）填入客户端时，客户端会以特定 `User-Agent`（例如 `clash-verge/v2.x` 或 `mihomo/1.x`）发起 HTTPS GET 请求。机场后端面板（如 V2Board、Xboard、SSPanel 等）识别该 UA 后，会动态下发适配 Mihomo/Clash 结构的 YAML 文件，并在 HTTP 响应头中附带 `Subscription-Userinfo` 字段（包含 `upload`、`download`、`total`、`expire` 四个数值），客户端据此在界面渲染出你的已用流量、总流量和到期时间。

### 2. 为什么强烈建议使用“覆写（Override）”而非直接改订阅？

很多机场自带的默认规则往往存在以下痛点：规则库陈旧、把部分常见开发站点或流媒体塞进错误的分组、缺少严格的防 DNS 泄露配置，甚至将某些高频下载域名误走高倍率节点。

如果你直接打开订阅文件手动修改，**下一次点击“更新订阅”时，所有修改都会被服务器下发的新文件无情覆盖**。正确的工程化做法是使用客户端的 **覆写（Merge / Script）机制**：

- **YAML Merge（合并覆写）**：适用于简单修改。通过 `prepend-rules` 在机场原有规则的最顶部插入你的自定义规则（例如强制把某个内网域名设直连，或把 AI 域名强制指定到美国节点组），通过 `dns` 区块替换掉不合理的默认 DNS。
- **JavaScript 扩展脚本（Script）**：适用于深度定制。脚本接收解析后的 `config` 对象作为入参，你可以用几行 JS 代码自动过滤掉节点名中含“过期”、“剩余流量”、“倍率 3x”等关键词的无效或高倍率节点，自动按地区生成测速组，并注入你信任的 MRS 规则集。

下面是一个轻量、实用的 JavaScript 覆写思路示例（兼容 Clash Verge Rev 等客户端的全局扩展脚本）：

```javascript
function main(config) {
  // 1. 过滤掉标题类提示节点（无实际转发能力）
  const excludeRegex = /剩余流量|套餐到期|官网|失联|重置/;
  if (Array.isArray(config.proxies)) {
    config.proxies = config.proxies.filter(p => !excludeRegex.test(p.name));
  }

  // 2. 在原有规则最前面注入高优先级自定义规则
  const customRules = [
    "DOMAIN-SUFFIX,openai.com,🤖 AI服务",
    "DOMAIN-SUFFIX,claude.ai,🤖 AI服务",
    "DOMAIN-SUFFIX,anthropic.com,🤖 AI服务",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve"
  ];
  config.rules = [...customRules, ...(config.rules || [])];

  // 3. 统一开启测速归一化与并发建连
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;

  return config;
}
```

### 3. 订阅安全红线：规避四大常见风险

在机场使用周期中，订阅链接相当于你账号的“明文通行证”。任何拿到你订阅 URL 的人，无需你的登录密码就能直接导入你的全部节点并消耗你的流量配额。请务必牢记以下四条安全红线：

1. **远离不明来源的第三方在线订阅转换（Subconverter）**：将原始订阅 URL 粘贴到公共在线转换网站，意味着把你的订阅 Token 和所有节点凭证完整暴露给第三方服务器。如果确实需要跨格式转换，应优先选择机场原生提供的对应格式订阅，或在本地电脑/私有 VPS 上自行部署转换后端。
2. **绝不在公开截图、日志求助或 GitHub Issue 中暴露订阅 URL 与配置文件**：排查故障向社区提问时，必须对 `proxies` 中的 `server`、`password`、`uuid`、`public-key`、`short-id` 以及订阅链接中的 `token` 字段进行脱敏打码。
3. **定期在机场后台重置订阅链接（Reset Token）**：如果你曾在不信任的设备登录、误将配置文件同步到公共网盘，或者发现流量在夜间无故大幅消耗，应第一时间在机场用户面板重置订阅链接并更新所有自有设备。
4. **警惕非官方渠道下载的“魔改客户端”**：务必从开源项目的官方 GitHub Releases 核对 SHA-256 校验值下载安装包，切勿从搜索引擎竞价广告或陌生网盘下载所谓“破解版/内置节点版 Clash”，此类安装包极易捆绑木马或静默窃取剪贴板与订阅凭证。

---

## 六、高频故障排查矩阵：从现象到根因的系统定位

遇到“连上却打不开网页”时，切忌盲目重装软件或反复重启电脑。打开客户端的 **连接（Connections）** 与 **日志（Logs）** 面板，按以下排查矩阵逐层定位，通常 3 分钟内就能锁定病灶：

| 故障现象 | 常见根因 | 精准定位方法 | 标准修复方案 |
| --- | --- | --- | --- |
| **订阅更新失败 / 提示 403、Timeout 或 TLS 握手错误** | 订阅域名被本地网络阻断、本地系统时间偏差过大、旧代理未关闭导致死循环 | 在客户端勾选“通过代理更新”或临时关闭系统代理后重试；检查系统时区与秒级时间同步 | 开启系统自动校准时间；从机场官方公告获取最新备用订阅域名；必要时切换手机热点完成首次拉取 |
| **节点测速有绿色延迟，但浏览器所有网页均无法打开** | 系统代理端口与内核监听端口不一致；旧客户端退出时残留了失效的系统代理配置；DNS 解析失败 | 打开客户端“连接”页，观察刷新网页时是否有新连接进入内核；若无任何记录，说明流量未进入内核 | 关闭并重新打开“系统代理”开关；检查浏览器是否装有 SwitchyOmega 等代理插件冲突；核对 `dns.proxy-server-nameserver` 是否可用 |
| **开启 TUN 模式后全网断连或局域网无法访问** | 缺少管理员权限/服务未启动；`auto-detect-interface` 选错了虚拟网卡（如 Docker/VMware 网卡）；与其他 VPN 路由冲突 | 查看内核日志是否报错 `operation not permitted` 或路由写入失败；在终端执行 `ipconfig` / `route print` | 安装客户端内置 Service Mode；手动指定物理出口网卡名称或排除虚拟网卡；关闭冲突的企业 VPN |
| **访问 AI 平台或流媒体提示“所在地区不可用”** | 规则未覆盖该服务全部关联域名（如登录鉴权域名走了直连）；浏览器存在 IPv6 或 WebRTC 真实 IP 泄露；所选节点 IP 被目标平台风控 | 在“连接”页按域名搜索目标站点，检查是否全部命中同一个海外策略组；访问 IP 检测页核对 IPv4/IPv6 与 DNS 出口 | 将目标服务的完整域名集写入前置覆写规则并绑定固定地区 `select` 策略组；在配置中关闭 `ipv6: false` 并在浏览器限制 WebRTC |
| **套餐流量消耗异常偏快，与实际浏览量严重不符** | 误选了高倍率（如 2x–5x）专线节点作为日常总出口；云盘同步、系统更新、BT/PT 下载或视频缓存未走直连；`url-test` 间隔过短 | 在“连接”页按“下载流量”降序排序，立刻找出耗流大户进程与域名；核对当前节点名称中的倍率标识 | 将大流量下载软件（如迅雷、网盘、Steam 下载域名）加入直连规则；日常浏览改用 1x 标准节点；使用 [机场真实成本计算器](/tools/cost-calculator/) 核查倍率对每 GB 成本的实际影响 |

### 进阶排查：看懂“连接（Connections）”面板的三个关键字段

Mihomo 客户端的实时连接监控面板是排查分流问题的“显微镜”，重点盯紧三列信息：

1. **Host / Destination**：如果此处显示的是纯 IP 而非域名，且你的域名规则没有生效，说明流量未经过 Fake-IP 且 `sniffer` 未成功嗅探，需检查 `sniffer.enable` 是否开启。
2. **Rule**：清晰展示了该连接究竟命中了哪一行规则（例如 `RuleSet(cn_domain)` 或 `Match`）。如果你发现国内视频网站命中了 `Match` 走了代理，说明国内规则集未正确加载或规则顺序有误。
3. **Chains（链路）**：从右向左展示了该连接经过的策略组与最终落地节点。如果你在 `select` 组切了节点，但长连接（如 WebSocket、聊天软件、流媒体缓冲）依然停留在旧节点上，需要点击“关闭全部连接”强制重建。

---

## 七、总结与生态延伸建议

Clash 与 Mihomo 生态之所以历经数年演进仍保持极高生命力，在于它用一套可读性极强的 YAML 规则体系，把“协议传输”“智能 DNS 防污染”“三层虚拟网卡透明转发”与“可编程覆写”统一进了清晰可控的工程模型中。

对于刚起步的用户，建议遵循 **“选对开源 Mihomo 客户端 → 优先使用机场原生订阅 → 开启 Fake-IP 与合理白名单 → 用轻量覆写脚本固定个人规则 → 严守订阅安全红线”** 的五步路径。

如果你正在为不同设备规划统一的代理方案，或者希望评估现有套餐在流量倍率与多端并发下的真实性价比，可以继续浏览节点地图的相关专题与工具：

- 桌面与移动端客户端索引：[Clash 客户端专题](/clients/clash/)、[Shadowrocket 专题](/clients/shadowrocket/)、[V2RayN 专题](/clients/v2rayn/)、[sing-box 专题](/clients/sing-box/)
- 选型与成本工具：[机场套餐成本计算器](/tools/cost-calculator/)、[多维参数对比工具](/tools/compare/)、[机场推荐决策框架](/recommend/) 与 [品牌档案库](/brands/)
- 延伸深度阅读：[机场套餐价格与性价比研究](/articles/airport-pricing-value-research/)、[sing-box 机场完整指南](/articles/sing-box-airport-guide/)
