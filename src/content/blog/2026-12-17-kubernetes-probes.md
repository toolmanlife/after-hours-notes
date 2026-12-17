---
title: "K8s 的三种探针：什么时候摘流量，什么时候重启？"
description: "从 Pod Running 却接不到流量说起，分清 startup、readiness、liveness，并用两条命令验证是摘流量还是重启。"
date: "2026-12-17"
category: "运维"
tags: ["Kubernetes", "DevOps", "故障排查"]
draft: false
---

Pod 显示 `Running`，却没接到流量；另一个 Pod 看着端口还开着，容器却在反复重启。两种现象都可能和探针有关，但处理方式正好相反。配探针前，先问：**失败之后，我希望 Kubernetes 做什么？**

## 三种探针，三个不同决定

| 探针 | 问什么 | 失败到阈值后 |
| --- | --- | --- |
| `startupProbe` | 应用启动完成了吗？ | kubelet 终止该容器，再按重启策略处理。配置了它，成功前不会执行另外两种探针。 |
| `readinessProbe` | 这个实例现在能接新请求吗？ | Pod 会变为未就绪，匹配的 Service 通常不再把新流量送给它。**不会因此重启容器。** |
| `livenessProbe` | 应用是否卡死到需要重启？ | kubelet 终止该容器，再按重启策略处理；常见 Deployment 会重启容器，不是另建一个 Pod。 |

## 三个场景，别都填同一个健康检查

假设有个 API，启动时要把索引读进内存。还在初始化时，用 **startup** 给它留足时间。如果最慢要约 70 秒，可先在测试环境试 `periodSeconds: 5`、`failureThreshold: 20`，启动预算约 100 秒，再根据冷启动实测调整，别把这个数当通用模板。

运行后，如果某个实例暂时不适合接单，例如它自己的连接池还没初始化好，让 **readiness** 摘流量。反过来，只有实例陷入重启能恢复的问题，比如请求处理线程卡死，才适合让 **liveness** 介入。

尤其别把共享数据库的连通性塞进 **liveness**。数据库短暂中断，重启所有应用副本也修不好数据库，还会叠加重连压力。即使加到 **readiness**，也要先想清楚：共享依赖一断，是不是所有副本都会被摘掉？如果应用能继续提供部分功能，就别把这种降级一律判成未就绪。

## 怎么验证自己配对了？

```bash
kubectl describe pod <pod> -n <namespace>
kubectl get endpointslice -n <namespace> \
  -l kubernetes.io/service-name=<service> -o yaml
```

先看 Pod 事件究竟报哪种 probe failed，再看 EndpointSlice 里该实例是不是仍然 `ready`。**Ready 掉了但重启数没涨**，先查接流量的条件；**重启数在涨**，回到事件核实是探针失败，还是进程退出、OOM 等别的原因。不要只盯着 `Running`。

参考：[Kubernetes 探针机制](https://kubernetes.io/docs/concepts/workloads/pods/probes/) · [探针配置与示例](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)
