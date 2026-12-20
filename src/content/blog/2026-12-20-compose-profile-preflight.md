---
title: "Compose 明明写了服务，为什么还报 undefined service？"
description: "用同一份配置对比两次校验，排查 profiles 和 depends_on，在 CI 里拦住无效的发布组合。"
date: "2026-12-20"
category: "运维"
tags: ["Docker Compose", "DevOps", "CI/CD"]
draft: false
---

Compose 报 `depends on undefined service`，但服务名明明在 YAML 里。先别改 DNS，也别急着重建容器：**写在文件里，不代表服务进了这次命令使用的配置。** 看一眼它是否被 `profiles` 排除。

## 用两次配置检查分辨是不是 profile 的问题

下面是虚构示例。把它保存为 `compose.yaml`；镜像只为满足配置定义，下面的检查不拉镜像、不启动容器。

```yaml
services:
  app:
    image: nginx:alpine
    depends_on:
      - helper
  helper:
    image: nginx:alpine
    profiles: ["extra"]
```

```bash
COMPOSE_PROFILES= docker compose -f compose.yaml config -q
COMPOSE_PROFILES= docker compose -f compose.yaml --profile extra config -q
```

按 Compose 的规则，第一条应失败：`app` 默认启用，`helper` 没启用，而这个依赖是必需的。第二条应通过：启用 `extra` 后两个服务都在这次配置里。**`depends_on` 本身不会替你打开另一个服务的 profile。** 如果第二条仍有报错，再核对服务名、`-f` 的文件和顺序，以及本次的环境变量，不要只看单份 YAML。[Compose profiles 参考](https://docs.docker.com/reference/compose-file/profiles/) · [config 命令参考](https://docs.docker.com/reference/cli/docker/compose/config/)

## 修法取决于依赖是不是真的可选

- **没有 helper 就不能工作：** 如果每次启动 app 都需要它，让 helper 默认启用。若这组服务只在特定环境使用，就把 app 和 helper 放进同一个 profile，再明确启用它。
- **只有某个功能才需要 helper：** 默认配置不声明这条必需依赖，并确保应用禁用该功能。启用功能的发布配置再同时启用 helper、加回依赖。不要只把依赖改成可选，就假定应用能正常降级。

在 CI 里，对**实际发布的每一组** Compose 文件、环境和 profile 跑 `config -q`。不要只跑一次 `--profile '*'`：全开能通过，不代表默认组合能通过。验证通过只说明 Compose 配置有效；容器是否正常运行、是否在同一网络、应用能否访问对方，仍要在部署后分开检查。[Compose 网络文档](https://docs.docker.com/compose/how-tos/networking/)
