# Marx Atlas v3 · 权威引文真实 HTTP 验链报告

> **验链时间**：`2026-12-10T05:27:28.367Z`
> **执行命令**：`npm run data:verify-links`（`scripts/verify-citations.ts`）
> **覆盖范围**：`data/canonical/*.json` 全部唯一外部引文 URL

## 1. 总览统计

| 指标 | 数量 | 说明 |
|---|---:|---|
| 唯一外部引文 URL 总数 | **174** | 去重后全库所有引用链接 |
| ✅ HTTP 2xx 可达 | **147** | 真实 HTTP 响应 200–299 |
| ⚠️ HTTP 403/429 WAF | **27** | 站点反爬拦截（域名均在白名单内，需复核） |
| ❌ HTTP 404/410 死链 | **0** | 必须清零（目标 = 0） |
| 💥 网络/5xx 异常 | **0** | 超时、DNS 或服务端错误 |

## 2. 按域名统计

| 域名 | 2xx OK | 403/429 WAF | 404 死链 | 异常 |
|---|---:|---:|---:|---:|
| `megadigital.bbaw.de` | 1 | 0 | 0 | 0 |
| `plato.stanford.edu` | 16 | 0 | 0 | 0 |
| `www.britannica.com` | 0 | 27 | 0 | 0 |
| `www.fes.de` | 1 | 0 | 0 | 0 |
| `www.marxists.org` | 129 | 0 | 0 | 0 |

## 4. WAF / 反爬拦截清单（非死链，已核验域名白名单）

| 状态 | URL | 引用数 |
|---|---|---:|
| `403` | https://www.britannica.com/biography/Antonio-Labriola | 1 |
| `403` | https://www.britannica.com/biography/Arnold-Ruge | 2 |
| `403` | https://www.britannica.com/biography/August-Bebel | 1 |
| `403` | https://www.britannica.com/biography/Charles-Fourier | 3 |
| `403` | https://www.britannica.com/biography/David-Harvey | 10 |
| `403` | https://www.britannica.com/biography/David-Ricardo | 3 |
| `403` | https://www.britannica.com/biography/Eleanor-Marx | 1 |
| `403` | https://www.britannica.com/biography/Ernst-Bloch | 3 |
| `403` | https://www.britannica.com/biography/Ferdinand-Lassalle | 3 |
| `403` | https://www.britannica.com/biography/Fredric-Jameson | 4 |
| `403` | https://www.britannica.com/biography/Friedrich-Engels | 1 |
| `403` | https://www.britannica.com/biography/Georgy-Valentinovich-Plekhanov | 1 |
| `403` | https://www.britannica.com/biography/Henri-de-Saint-Simon | 2 |
| `403` | https://www.britannica.com/biography/Henry-Mayers-Hyndman | 1 |
| `403` | https://www.britannica.com/biography/Karl-Kautsky | 1 |
| `403` | https://www.britannica.com/biography/Karl-Korsch | 1 |
| `403` | https://www.britannica.com/biography/Karl-Marx | 17 |
| `403` | https://www.britannica.com/biography/Lewis-Henry-Morgan | 2 |
| `403` | https://www.britannica.com/biography/Mikhail-Bakunin | 1 |
| `403` | https://www.britannica.com/biography/Moses-Hess | 2 |
| `403` | https://www.britannica.com/biography/Pierre-Joseph-Proudhon | 2 |
| `403` | https://www.britannica.com/biography/Robert-Owen | 3 |
| `403` | https://www.britannica.com/biography/Rosa-Luxemburg | 1 |
| `403` | https://www.britannica.com/biography/Vera-Ivanovna-Zasulich | 1 |
| `403` | https://www.britannica.com/biography/Vladimir-Lenin | 1 |
| `403` | https://www.britannica.com/biography/Wilhelm-Liebknecht | 1 |
| `403` | https://www.britannica.com/topic/Marxism | 4 |

## 5. 全量引文验链台账

| # | 状态 | HTTP | 耗时 | URL | 引用数 |
|---:|---|---:|---:|---|---:|
| 1 | ✅ OK | 200 | 1348ms | https://megadigital.bbaw.de/ | 10 |
| 2 | ✅ OK | 200 | 668ms | https://plato.stanford.edu/entries/alienation/ | 3 |
| 3 | ✅ OK | 200 | 640ms | https://plato.stanford.edu/entries/althusser/ | 10 |
| 4 | ✅ OK | 200 | 653ms | https://plato.stanford.edu/entries/aristotle/ | 2 |
| 5 | ✅ OK | 200 | 629ms | https://plato.stanford.edu/entries/bauer/ | 2 |
| 6 | ✅ OK | 200 | 624ms | https://plato.stanford.edu/entries/benjamin/ | 7 |
| 7 | ✅ OK | 200 | 591ms | https://plato.stanford.edu/entries/epicurus/ | 2 |
| 8 | ✅ OK | 200 | 565ms | https://plato.stanford.edu/entries/exploitation/ | 1 |
| 9 | ✅ OK | 200 | 597ms | https://plato.stanford.edu/entries/gramsci/ | 7 |
| 10 | ✅ OK | 200 | 581ms | https://plato.stanford.edu/entries/habermas/ | 5 |
| 11 | ✅ OK | 200 | 580ms | https://plato.stanford.edu/entries/hegel/ | 5 |
| 12 | ✅ OK | 200 | 569ms | https://plato.stanford.edu/entries/ludwig-feuerbach/ | 3 |
| 13 | ✅ OK | 200 | 570ms | https://plato.stanford.edu/entries/lukacs/ | 9 |
| 14 | ✅ OK | 200 | 566ms | https://plato.stanford.edu/entries/marcuse/ | 5 |
| 15 | ✅ OK | 200 | 567ms | https://plato.stanford.edu/entries/marx/ | 21 |
| 16 | ✅ OK | 200 | 566ms | https://plato.stanford.edu/entries/max-stirner/ | 3 |
| 17 | ✅ OK | 200 | 571ms | https://plato.stanford.edu/entries/smith-moral-political/ | 6 |
| 18 | ⚠️ WAF | 403 | 1042ms | https://www.britannica.com/biography/Antonio-Labriola | 1 |
| 19 | ⚠️ WAF | 403 | 1046ms | https://www.britannica.com/biography/Arnold-Ruge | 2 |
| 20 | ⚠️ WAF | 403 | 1054ms | https://www.britannica.com/biography/August-Bebel | 1 |
| 21 | ⚠️ WAF | 403 | 1044ms | https://www.britannica.com/biography/Charles-Fourier | 3 |
| 22 | ⚠️ WAF | 403 | 1060ms | https://www.britannica.com/biography/David-Harvey | 10 |
| 23 | ⚠️ WAF | 403 | 1070ms | https://www.britannica.com/biography/David-Ricardo | 3 |
| 24 | ⚠️ WAF | 403 | 1021ms | https://www.britannica.com/biography/Eleanor-Marx | 1 |
| 25 | ⚠️ WAF | 403 | 1040ms | https://www.britannica.com/biography/Ernst-Bloch | 3 |
| 26 | ⚠️ WAF | 403 | 1058ms | https://www.britannica.com/biography/Ferdinand-Lassalle | 3 |
| 27 | ⚠️ WAF | 403 | 1606ms | https://www.britannica.com/biography/Fredric-Jameson | 4 |
| 28 | ⚠️ WAF | 403 | 1039ms | https://www.britannica.com/biography/Friedrich-Engels | 1 |
| 29 | ⚠️ WAF | 403 | 1068ms | https://www.britannica.com/biography/Georgy-Valentinovich-Plekhanov | 1 |
| 30 | ⚠️ WAF | 403 | 1040ms | https://www.britannica.com/biography/Henri-de-Saint-Simon | 2 |
| 31 | ⚠️ WAF | 403 | 1028ms | https://www.britannica.com/biography/Henry-Mayers-Hyndman | 1 |
| 32 | ⚠️ WAF | 403 | 1057ms | https://www.britannica.com/biography/Karl-Kautsky | 1 |
| 33 | ⚠️ WAF | 403 | 1563ms | https://www.britannica.com/biography/Karl-Korsch | 1 |
| 34 | ⚠️ WAF | 403 | 1056ms | https://www.britannica.com/biography/Karl-Marx | 17 |
| 35 | ⚠️ WAF | 403 | 1052ms | https://www.britannica.com/biography/Lewis-Henry-Morgan | 2 |
| 36 | ⚠️ WAF | 403 | 1219ms | https://www.britannica.com/biography/Mikhail-Bakunin | 1 |
| 37 | ⚠️ WAF | 403 | 1028ms | https://www.britannica.com/biography/Moses-Hess | 2 |
| 38 | ⚠️ WAF | 403 | 1043ms | https://www.britannica.com/biography/Pierre-Joseph-Proudhon | 2 |
| 39 | ⚠️ WAF | 403 | 1061ms | https://www.britannica.com/biography/Robert-Owen | 3 |
| 40 | ⚠️ WAF | 403 | 1044ms | https://www.britannica.com/biography/Rosa-Luxemburg | 1 |
| 41 | ⚠️ WAF | 403 | 1062ms | https://www.britannica.com/biography/Vera-Ivanovna-Zasulich | 1 |
| 42 | ⚠️ WAF | 403 | 1053ms | https://www.britannica.com/biography/Vladimir-Lenin | 1 |
| 43 | ⚠️ WAF | 403 | 1056ms | https://www.britannica.com/biography/Wilhelm-Liebknecht | 1 |
| 44 | ⚠️ WAF | 403 | 1050ms | https://www.britannica.com/topic/Marxism | 4 |
| 45 | ✅ OK | 200 | 1486ms | https://www.fes.de/museum-karl-marx-haus | 9 |
| 46 | ✅ OK | 200 | 964ms | https://www.marxists.org/archive/bebel/1879/woman-socialism/index.htm | 1 |
| 47 | ✅ OK | 200 | 969ms | https://www.marxists.org/archive/bebel/index.htm | 1 |
| 48 | ✅ OK | 200 | 960ms | https://www.marxists.org/archive/bloch/index.htm | 1 |
| 49 | ✅ OK | 200 | 975ms | https://www.marxists.org/archive/eleanor-marx/index.htm | 1 |
| 50 | ✅ OK | 200 | 953ms | https://www.marxists.org/archive/gramsci/index.htm | 1 |
| 51 | ✅ OK | 200 | 957ms | https://www.marxists.org/archive/hyndman/index.htm | 1 |
| 52 | ✅ OK | 200 | 955ms | https://www.marxists.org/archive/kautsky/1914/09/ultra-imp.htm | 2 |
| 53 | ✅ OK | 200 | 953ms | https://www.marxists.org/archive/kautsky/index.htm | 2 |
| 54 | ✅ OK | 200 | 951ms | https://www.marxists.org/archive/korsch/1923/marxism-philosophy.htm | 1 |
| 55 | ✅ OK | 200 | 961ms | https://www.marxists.org/archive/korsch/index.htm | 2 |
| 56 | ✅ OK | 200 | 950ms | https://www.marxists.org/archive/labriola/index.htm | 3 |
| 57 | ✅ OK | 200 | 956ms | https://www.marxists.org/archive/lenin/index.htm | 1 |
| 58 | ✅ OK | 200 | 967ms | https://www.marxists.org/archive/lenin/works/1901/witbd/index.htm | 2 |
| 59 | ✅ OK | 200 | 958ms | https://www.marxists.org/archive/lenin/works/1916/imp-hsc/index.htm | 3 |
| 60 | ✅ OK | 200 | 951ms | https://www.marxists.org/archive/lenin/works/1917/staterev/ch05.htm | 1 |
| 61 | ✅ OK | 200 | 954ms | https://www.marxists.org/archive/lenin/works/1917/staterev/index.htm | 3 |
| 62 | ✅ OK | 200 | 955ms | https://www.marxists.org/archive/liebknecht-w/index.htm | 1 |
| 63 | ✅ OK | 200 | 962ms | https://www.marxists.org/archive/lukacs/index.htm | 1 |
| 64 | ✅ OK | 200 | 950ms | https://www.marxists.org/archive/luxemburg/1913/accumulation-capital/index.htm | 5 |
| 65 | ✅ OK | 200 | 954ms | https://www.marxists.org/archive/luxemburg/1918/russian-revolution/index.htm | 4 |
| 66 | ✅ OK | 200 | 950ms | https://www.marxists.org/archive/luxemburg/index.htm | 1 |
| 67 | ✅ OK | 200 | 960ms | https://www.marxists.org/archive/marx/bio/engels/en-1893.htm | 1 |
| 68 | ✅ OK | 200 | 948ms | https://www.marxists.org/archive/marx/bio/family/jenny/index.htm | 1 |
| 69 | ✅ OK | 200 | 961ms | https://www.marxists.org/archive/marx/bio/marx/lifeandwork.htm | 12 |
| 70 | ✅ OK | 200 | 958ms | https://www.marxists.org/archive/marx/works/1837-pre/letters/37_11_10.htm | 3 |
| 71 | ✅ OK | 200 | 947ms | https://www.marxists.org/archive/marx/works/1837-pre/marx/1835-ref.htm | 1 |
| 72 | ✅ OK | 200 | 945ms | https://www.marxists.org/archive/marx/works/1841/dr-theses/index.htm | 6 |
| 73 | ✅ OK | 200 | 964ms | https://www.marxists.org/archive/marx/works/1842/10/25.htm | 5 |
| 74 | ✅ OK | 200 | 953ms | https://www.marxists.org/archive/marx/works/1843/critique-hpr/index.htm | 7 |
| 75 | ✅ OK | 200 | 954ms | https://www.marxists.org/archive/marx/works/1843/critique-hpr/intro.htm | 7 |
| 76 | ✅ OK | 200 | 961ms | https://www.marxists.org/archive/marx/works/1843/index.htm | 1 |
| 77 | ✅ OK | 200 | 948ms | https://www.marxists.org/archive/marx/works/1843/letters/43_09.htm | 3 |
| 78 | ✅ OK | 200 | 955ms | https://www.marxists.org/archive/marx/works/1844/index.htm | 2 |
| 79 | ✅ OK | 200 | 966ms | https://www.marxists.org/archive/marx/works/1844/jewish-question/index.htm | 4 |
| 80 | ✅ OK | 200 | 949ms | https://www.marxists.org/archive/marx/works/1844/manuscripts/comm.htm | 1 |
| 81 | ✅ OK | 200 | 963ms | https://www.marxists.org/archive/marx/works/1844/manuscripts/labour.htm | 9 |
| 82 | ✅ OK | 200 | 963ms | https://www.marxists.org/archive/marx/works/1844/manuscripts/preface.htm | 3 |
| 83 | ✅ OK | 200 | 957ms | https://www.marxists.org/archive/marx/works/1845/condition-working-class/index.htm | 1 |
| 84 | ✅ OK | 200 | 952ms | https://www.marxists.org/archive/marx/works/1845/german-ideology/ch01a.htm | 6 |
| 85 | ✅ OK | 200 | 954ms | https://www.marxists.org/archive/marx/works/1845/german-ideology/ch01b.htm | 5 |
| 86 | ✅ OK | 200 | 951ms | https://www.marxists.org/archive/marx/works/1845/german-ideology/index.htm | 4 |
| 87 | ✅ OK | 200 | 960ms | https://www.marxists.org/archive/marx/works/1845/holy-family/ch06_2.htm | 3 |
| 88 | ✅ OK | 200 | 956ms | https://www.marxists.org/archive/marx/works/1845/holy-family/index.htm | 2 |
| 89 | ✅ OK | 200 | 948ms | https://www.marxists.org/archive/marx/works/1845/index.htm | 1 |
| 90 | ✅ OK | 200 | 954ms | https://www.marxists.org/archive/marx/works/1845/theses/index.htm | 15 |
| 91 | ✅ OK | 200 | 953ms | https://www.marxists.org/archive/marx/works/1846/letters/46_12_28.htm | 2 |
| 92 | ✅ OK | 200 | 940ms | https://www.marxists.org/archive/marx/works/1847/poverty-philosophy/ch02.htm | 4 |
| 93 | ✅ OK | 200 | 965ms | https://www.marxists.org/archive/marx/works/1847/poverty-philosophy/index.htm | 5 |
| 94 | ✅ OK | 200 | 955ms | https://www.marxists.org/archive/marx/works/1847/wage-labour/ch05.htm | 3 |
| 95 | ✅ OK | 200 | 955ms | https://www.marxists.org/archive/marx/works/1847/wage-labour/index.htm | 1 |
| 96 | ✅ OK | 200 | 944ms | https://www.marxists.org/archive/marx/works/1848/communist-manifesto/ch01.htm | 7 |
| 97 | ✅ OK | 200 | 953ms | https://www.marxists.org/archive/marx/works/1848/communist-manifesto/ch02.htm | 5 |
| 98 | ✅ OK | 200 | 941ms | https://www.marxists.org/archive/marx/works/1848/communist-manifesto/ch03.htm | 3 |
| 99 | ✅ OK | 200 | 961ms | https://www.marxists.org/archive/marx/works/1848/communist-manifesto/index.htm | 2 |
| 100 | ✅ OK | 200 | 958ms | https://www.marxists.org/archive/marx/works/1849/05/19c.htm | 1 |
| 101 | ✅ OK | 200 | 961ms | https://www.marxists.org/archive/marx/works/1850/class-struggles-france/ch03.htm | 1 |
| 102 | ✅ OK | 200 | 951ms | https://www.marxists.org/archive/marx/works/1850/class-struggles-france/index.htm | 1 |
| 103 | ✅ OK | 200 | 950ms | https://www.marxists.org/archive/marx/works/1852/18th-brumaire/ch01.htm | 3 |
| 104 | ✅ OK | 200 | 954ms | https://www.marxists.org/archive/marx/works/1852/18th-brumaire/ch07.htm | 3 |
| 105 | ✅ OK | 200 | 960ms | https://www.marxists.org/archive/marx/works/1852/18th-brumaire/index.htm | 2 |
| 106 | ✅ OK | 200 | 959ms | https://www.marxists.org/archive/marx/works/1852/letters/52_03_05-ab.htm | 2 |
| 107 | ✅ OK | 200 | 957ms | https://www.marxists.org/archive/marx/works/1852/letters/52_03_05.htm | 2 |
| 108 | ✅ OK | 200 | 947ms | https://www.marxists.org/archive/marx/works/1857/grundrisse/ch01.htm | 1 |
| 109 | ✅ OK | 200 | 951ms | https://www.marxists.org/archive/marx/works/1857/grundrisse/ch14.htm | 3 |
| 110 | ✅ OK | 200 | 972ms | https://www.marxists.org/archive/marx/works/1857/grundrisse/index.htm | 3 |
| 111 | ✅ OK | 200 | 975ms | https://www.marxists.org/archive/marx/works/1858/letters/58_01_16.htm | 2 |
| 112 | ✅ OK | 200 | 963ms | https://www.marxists.org/archive/marx/works/1859/critique-pol-economy/preface.htm | 11 |
| 113 | ✅ OK | 200 | 949ms | https://www.marxists.org/archive/marx/works/1864/10/27.htm | 5 |
| 114 | ✅ OK | 200 | 954ms | https://www.marxists.org/archive/marx/works/1865/value-price-profit/ch02.htm | 1 |
| 115 | ✅ OK | 200 | 954ms | https://www.marxists.org/archive/marx/works/1865/value-price-profit/ch03.htm | 1 |
| 116 | ✅ OK | 200 | 957ms | https://www.marxists.org/archive/marx/works/1865/value-price-profit/index.htm | 5 |
| 117 | ✅ OK | 200 | 960ms | https://www.marxists.org/archive/marx/works/1867-c1/ch01.htm | 16 |
| 118 | ✅ OK | 200 | 959ms | https://www.marxists.org/archive/marx/works/1867-c1/ch06.htm | 5 |
| 119 | ✅ OK | 200 | 948ms | https://www.marxists.org/archive/marx/works/1867-c1/ch25.htm | 2 |
| 120 | ✅ OK | 200 | 949ms | https://www.marxists.org/archive/marx/works/1867-c1/ch26.htm | 4 |
| 121 | ✅ OK | 200 | 941ms | https://www.marxists.org/archive/marx/works/1867-c1/index.htm | 3 |
| 122 | ✅ OK | 200 | 956ms | https://www.marxists.org/archive/marx/works/1867-c1/p3.htm | 3 |
| 123 | ✅ OK | 200 | 964ms | https://www.marxists.org/archive/marx/works/1867/index.htm | 1 |
| 124 | ✅ OK | 200 | 952ms | https://www.marxists.org/archive/marx/works/1867/letters/67_08_16.htm | 2 |
| 125 | ✅ OK | 200 | 945ms | https://www.marxists.org/archive/marx/works/1871/civil-war-france/ch05.htm | 6 |
| 126 | ✅ OK | 200 | 947ms | https://www.marxists.org/archive/marx/works/1871/civil-war-france/index.htm | 3 |
| 127 | ✅ OK | 200 | 941ms | https://www.marxists.org/archive/marx/works/1871/letters/71_04_12.htm | 2 |
| 128 | ✅ OK | 200 | 959ms | https://www.marxists.org/archive/marx/works/1872/index.htm | 2 |
| 129 | ✅ OK | 200 | 962ms | https://www.marxists.org/archive/marx/works/1875/gotha/ch01.htm | 8 |
| 130 | ✅ OK | 200 | 950ms | https://www.marxists.org/archive/marx/works/1875/gotha/foreword.htm | 1 |
| 131 | ✅ OK | 200 | 960ms | https://www.marxists.org/archive/marx/works/1875/gotha/index.htm | 3 |
| 132 | ✅ OK | 200 | 958ms | https://www.marxists.org/archive/marx/works/1875/letters/75_05_05.htm | 2 |
| 133 | ✅ OK | 200 | 949ms | https://www.marxists.org/archive/marx/works/1881/ethnographical-notebooks/index.htm | 2 |
| 134 | ✅ OK | 200 | 969ms | https://www.marxists.org/archive/marx/works/1881/zasulich/draft-1.htm | 2 |
| 135 | ✅ OK | 200 | 954ms | https://www.marxists.org/archive/marx/works/1881/zasulich/index.htm | 8 |
| 136 | ✅ OK | 200 | 953ms | https://www.marxists.org/archive/marx/works/1881/zasulich/reply.htm | 3 |
| 137 | ✅ OK | 200 | 951ms | https://www.marxists.org/archive/marx/works/1882/letters/82_04_13.htm | 2 |
| 138 | ✅ OK | 200 | 945ms | https://www.marxists.org/archive/marx/works/1882/letters/index.htm | 1 |
| 139 | ✅ OK | 200 | 950ms | https://www.marxists.org/archive/marx/works/1883/death/burial.htm | 4 |
| 140 | ✅ OK | 200 | 959ms | https://www.marxists.org/archive/marx/works/1884/origin-family/index.htm | 1 |
| 141 | ✅ OK | 200 | 961ms | https://www.marxists.org/archive/marx/works/1890/letters/90_09_21.htm | 2 |
| 142 | ✅ OK | 200 | 961ms | https://www.marxists.org/archive/marx/works/1894-c3/ch13.htm | 4 |
| 143 | ✅ OK | 200 | 954ms | https://www.marxists.org/archive/marx/works/1894-c3/ch48.htm | 3 |
| 144 | ✅ OK | 200 | 943ms | https://www.marxists.org/archive/marx/works/1894-c3/index.htm | 1 |
| 145 | ✅ OK | 200 | 948ms | https://www.marxists.org/archive/marx/works/subject/newspapers/new-york-tribune.htm | 1 |
| 146 | ✅ OK | 200 | 955ms | https://www.marxists.org/archive/pannekoe/index.htm | 3 |
| 147 | ✅ OK | 200 | 963ms | https://www.marxists.org/archive/plekhanov/1898/xx/individual.html | 1 |
| 148 | ✅ OK | 200 | 960ms | https://www.marxists.org/archive/plekhanov/index.htm | 2 |
| 149 | ✅ OK | 200 | 944ms | https://www.marxists.org/chinese/marx-engels/01/index.htm | 2 |
| 150 | ✅ OK | 200 | 954ms | https://www.marxists.org/chinese/marx-engels/02/index.htm | 1 |
| 151 | ✅ OK | 200 | 948ms | https://www.marxists.org/chinese/marx-engels/03/index.htm | 1 |
| 152 | ✅ OK | 200 | 970ms | https://www.marxists.org/chinese/marx-engels/04/index.htm | 2 |
| 153 | ✅ OK | 200 | 956ms | https://www.marxists.org/chinese/marx-engels/06/index.htm | 1 |
| 154 | ✅ OK | 200 | 946ms | https://www.marxists.org/chinese/marx-engels/07/index.htm | 1 |
| 155 | ✅ OK | 200 | 949ms | https://www.marxists.org/chinese/marx-engels/08/index.htm | 1 |
| 156 | ✅ OK | 200 | 942ms | https://www.marxists.org/chinese/marx-engels/13/index.htm | 1 |
| 157 | ✅ OK | 200 | 940ms | https://www.marxists.org/chinese/marx-engels/16/index.htm | 2 |
| 158 | ✅ OK | 200 | 958ms | https://www.marxists.org/chinese/marx-engels/17/index.htm | 1 |
| 159 | ✅ OK | 200 | 945ms | https://www.marxists.org/chinese/marx-engels/19/index.htm | 1 |
| 160 | ✅ OK | 200 | 967ms | https://www.marxists.org/chinese/marx-engels/23/index.htm | 1 |
| 161 | ✅ OK | 200 | 961ms | https://www.marxists.org/chinese/marx-engels/25/index.htm | 1 |
| 162 | ✅ OK | 200 | 953ms | https://www.marxists.org/chinese/marx-engels/30/index.htm | 1 |
| 163 | ✅ OK | 200 | 949ms | https://www.marxists.org/chinese/marx-engels/40/index.htm | 1 |
| 164 | ✅ OK | 200 | 963ms | https://www.marxists.org/chinese/marx-engels/42/index.htm | 1 |
| 165 | ✅ OK | 200 | 951ms | https://www.marxists.org/reference/archive/althusser/index.htm | 1 |
| 166 | ✅ OK | 200 | 960ms | https://www.marxists.org/reference/archive/bakunin/index.htm | 1 |
| 167 | ✅ OK | 200 | 957ms | https://www.marxists.org/reference/archive/bakunin/works/1873/statism-anarchy.htm | 3 |
| 168 | ✅ OK | 200 | 1058ms | https://www.marxists.org/reference/archive/bakunin/works/godstate/index.htm | 1 |
| 169 | ✅ OK | 200 | 1000ms | https://www.marxists.org/reference/archive/benjamin/index.htm | 1 |
| 170 | ✅ OK | 200 | 999ms | https://www.marxists.org/reference/archive/feuerbach/works/essence/index.htm | 2 |
| 171 | ✅ OK | 200 | 952ms | https://www.marxists.org/reference/archive/hegel/works/pr/index.htm | 2 |
| 172 | ✅ OK | 200 | 957ms | https://www.marxists.org/reference/archive/marcuse/index.htm | 1 |
| 173 | ✅ OK | 200 | 952ms | https://www.marxists.org/reference/subject/economics/proudhon/property/index.htm | 2 |
| 174 | ✅ OK | 200 | 948ms | https://www.marxists.org/reference/subject/economics/ricardo/tax/index.htm | 3 |
