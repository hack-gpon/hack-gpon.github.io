/*
 * Speed of TCP with CUBIC and BBR, measured with the Linux kernel 6.18 between two network namespaces, joined by a program
 * that imitates a line at 1 Gbps with a latency, a buffer and random losses. Each test lasts 10 seconds and was done three
 * times: here there is the run in the middle. `speeds` are the Mbps received in each second, `resent` the % of the packets.
 */
export const paths = [
  { id: 'near', name: 'Near server', latency: 5, buffer: 1000, loss: 0 },
  { id: 'small', name: 'Far server, small buffer', latency: 30, buffer: 500, loss: 0 },
  { id: 'big', name: 'Far server, big buffer', latency: 30, buffer: 4000, loss: 0 },
  { id: 'loss', name: 'Far server, some losses', latency: 30, buffer: 4000, loss: 0.01 }
]

export const runs = [
  { path: 'near', cc: 'cubic', connections: 1, average: 939, resent: 0.01, speeds: [919, 942, 941, 942, 941, 942, 942, 942, 942, 941] },
  { path: 'near', cc: 'cubic', connections: 8, average: 941, resent: 0.1, speeds: [934, 942, 941, 941, 942, 941, 942, 942, 942, 942] },
  { path: 'near', cc: 'bbr', connections: 1, average: 939, resent: 0.03, speeds: [918, 939, 942, 941, 942, 941, 942, 941, 942, 941] },
  { path: 'near', cc: 'bbr', connections: 8, average: 940, resent: 13, speeds: [920, 943, 939, 945, 940, 944, 938, 940, 944, 950] },
  { path: 'small', cc: 'cubic', connections: 1, average: 374, resent: 0.19, speeds: [286, 353, 367, 377, 389, 391, 390, 395, 395, 396] },
  { path: 'small', cc: 'cubic', connections: 8, average: 878, resent: 0.21, speeds: [614, 771, 841, 904, 941, 942, 942, 941, 942, 942] },
  { path: 'small', cc: 'bbr', connections: 1, average: 904, resent: 3.0, speeds: [699, 899, 956, 931, 926, 926, 904, 949, 927, 928] },
  { path: 'small', cc: 'bbr', connections: 8, average: 924, resent: 15, speeds: [780, 954, 920, 936, 940, 956, 928, 952, 936, 944] },
  { path: 'big', cc: 'cubic', connections: 1, average: 921, resent: 0.03, speeds: [737, 942, 942, 941, 942, 941, 941, 941, 941, 942] },
  { path: 'big', cc: 'cubic', connections: 8, average: 930, resent: 0.04, speeds: [824, 942, 942, 941, 941, 942, 941, 942, 942, 941] },
  { path: 'big', cc: 'bbr', connections: 1, average: 920, resent: 0.64, speeds: [727, 942, 942, 941, 942, 942, 942, 941, 941, 942] },
  { path: 'big', cc: 'bbr', connections: 8, average: 928, resent: 11, speeds: [689, 1000, 921, 935, 944, 934, 937, 953, 938, 1000] },
  { path: 'loss', cc: 'cubic', connections: 1, average: 156, resent: 0.01, speeds: [640, 231, 156, 142, 82, 86, 77, 52, 41, 48] },
  { path: 'loss', cc: 'cubic', connections: 8, average: 666, resent: 0.01, speeds: [824, 942, 927, 941, 774, 537, 455, 412, 417, 436] },
  { path: 'loss', cc: 'bbr', connections: 1, average: 916, resent: 0.55, speeds: [659, 970, 941, 941, 932, 950, 941, 942, 942, 942] },
  { path: 'loss', cc: 'bbr', connections: 8, average: 926, resent: 11, speeds: [688, 995, 930, 944, 961, 921, 950, 937, 950, 989] }
]
