// [English, Simplified Chinese] copy for the two views of each project.
const projects = [
  {
    id: 'calibre-01', name: 'CALIBRE 01', type: 'creative', tag: ['3D • Three.js', '3D • Three.js'],
    copy: ['Rotate a mechanical chronograph and press E to separate the movement, dial and case into seven assemblies.', '旋转这块机械计时表，按 E 把机芯、表盘、表壳等拆成七组，观察它们如何装配。']
  },
  {
    id: 'querywitness', name: 'QueryWitness', type: 'tools', tag: ['SQL • SQLite', 'SQL • SQLite'],
    copy: ['Find a small database where two SQL queries disagree. For COUNT(x) and COUNT(*), a single NULL is enough.', '用一个小数据库找出两条 SQL 查询的差异。表里只要有一行 NULL，COUNT(x) 和 COUNT(*) 就会给出不同结果。'],
    title: ['One row, two counts', '只有一行，为什么两次计数不同？'],
    prompt: ['Add a number or a NULL. Watch which count changes.', '往表里加一个数或一个空值，看看哪种计数会变。']
  },
  {
    id: 'quoteleaf', name: 'Quoteleaf', type: 'business', tag: ['Quoting', '报价单'],
    copy: ['Change hedge trimming from three hours to four. The quote rises from A$757.63 to A$846.45. Costs and margins stay off the client PDF.', '把修剪绿篱从 3 小时改成 4 小时，总报价从 757.63 涨到 846.45 澳元。发给客户的 PDF 隐去成本和利润。']
  },
  {
    id: 'SunshowerHarbor', name: 'Sunshower Harbor', type: 'creative', tag: ['3D • Three.js', '3D • Three.js'],
    copy: ['Explore a fishing village in the rain. Press Space for a one-minute tour or 7 to take the camera underwater.', '在雨中逛一座海上渔村。按空格跟着镜头游览一分钟，或按 7 潜入水下。']
  },
  {
    id: 'shopscope', name: 'ShopScope', type: 'business', tag: ['Retail reporting', '零售报表'],
    copy: ['Follow a month of sales and returns down to one shelf. There are two desk lamps left. A target of twelve means ordering ten.', '从一个月的销售和退货报表查到货架。台灯只剩 2 盏，目标库存是 12 盏，这次该补 10 盏。']
  },
  {
    id: 'JellyTank', name: 'JellyTank', type: 'creative', tag: ['WebGPU', 'WebGPU'], hash: '#jelly',
    copy: ['Drop a metal ball onto three blocks of jelly and adjust the stiffness. Compare how far each one dents. Requires WebGPU.', '让金属球落在三块果冻上，调节软硬程度，比较凹陷深度。需要支持 WebGPU 的浏览器。']
  },
  {
    id: 'bijectionlens', name: 'BijectionLens', type: 'tools', tag: ['Numerics', '数值计算'],
    copy: ['Check whether two lists can be paired within a tolerance. Matching 0.75 to the first available number can leave 0 stranded.', '检查两个列表能否在容差内一一配对。先给 0.75 选一个合格的数，可能会让 0 再也找不到搭档。'],
    title: ['Which zero gets a partner?', '哪个数该和零配对？'],
    prompt: ['Move the tolerance slider and compare two ways of pairing the same numbers.', '拖动容差滑块，比较同一组数字的两种配对方案。']
  },
  {
    id: 'listwell', name: 'Listwell', type: 'business', tag: ['Excel • CSV', 'Excel • CSV'],
    copy: ['Clean 48 sample contacts before an import. Review six duplicates and four flagged rows, then export an Excel workbook with the originals.', '导入前先整理 48 条示例联系人。核对 6 条重复项和 4 条待确认记录，导出保留原始数据的 Excel 工作簿。']
  },
  {
    id: 'dawngate-fleet', name: 'Dawngate Fleet', type: 'creative', tag: ['Real-time film', '实时短片'],
    copy: ['Follow a small skiff through a fleet of 37 ships in an 80-second voxel film rendered in the browser.', '跟随一艘小艇，在 37 艘飞船之间穿行。整部 80 秒的体素短片在浏览器里实时渲染。']
  },
  {
    id: 'tallymatch', name: 'TallyMatch', type: 'business', tag: ['Reconciliation', '收款对账'],
    copy: ['Match two payments to a single invoice. A$750 and A$300 against A$1,280 leave A$230 to collect. Check duplicate IDs before export.', '一张 1,280 澳元的发票分两笔收到 750 和 300 澳元，还差 230 澳元。导出前可以复核重复的收款编号。']
  },
  {
    id: 'joinwitness', name: 'JoinWitness', type: 'tools', tag: ['Data quality', '数据质量'],
    copy: ['Trace an inflated order total back to repeated customer keys. A left join turns four rows into eight and changes 250 to 510.', '顺着虚高的订单总额查到重复客户编号。一次左连接把 4 行变成 8 行，总额从 250 变成 510。'],
    title: ['How four orders add up to 510', '四笔订单怎么加出了 510？'],
    prompt: ['Change the matches for each customer. Find the first order that gets counted twice.', '修改每位客户的匹配次数，找出哪笔订单先被重复计算。']
  },
  {
    id: 'sitenote', name: 'SiteNote', type: 'business', tag: ['Inspections', '现场检查'],
    copy: ['Record a crack above the sink, attach a photo and print a room-by-room report from a 16-point inspection on your phone.', '在手机上按 16 项清单检查房间。记下水槽上方的裂缝，附上照片，再按房间生成可打印的报告。']
  },
  {
    id: 'valley-era-airbridge', name: 'Valley Era: Airbridge', type: 'creative', tag: ['Strategy • 中文', '策略游戏'], itch: 'valley-era-airbridge',
    copy: ['Pause with Space, press V to find households at risk of missing dinner and assign crews to repair a bridge. Desktop game in Chinese.', '按空格暂停，按 V 查看哪些家庭可能赶不上晚饭，再派人抢修桥梁。电脑版中文游戏。']
  },
  {
    id: 'RouteDefense', name: 'Route Defense', type: 'creative', tag: ['Strategy • 中文', '塔防游戏'], itch: 'route-defense',
    copy: ['Place a gate to redirect traffic past the towers. Check the route before pressing Enter to confirm. Desktop game in Chinese.', '用闸门改变敌人的行进路线，让防御塔多打几轮。确认路线后按回车。电脑版中文游戏。']
  },
  {
    id: 'abyssal-ping', name: 'Abyssal Ping', type: 'creative', tag: ['Game', '游戏'], itch: 'abyssal-ping',
    copy: ['In dark water, each sonar pulse reveals your surroundings and can give your position away. Move with WASD and click to ping.', '声呐能照亮漆黑的水域，也可能暴露你的位置。用 WASD 移动，点击鼠标发出脉冲。']
  },
  {
    id: 'gilded-loom', name: 'Gilded Loom', type: 'creative', tag: ['Game', '游戏'], itch: 'gilded-loom',
    copy: ['Hold the left mouse button to weave a loop around a swarm, then pull it tight. Right-click to pin the thread and dash.', '按住鼠标左键织线，绕住一群敌人后收紧。点击右键固定线头并冲刺。']
  }
];

const contributions = [
  {
    name: 'PyTables', repo: 'PyTables/PyTables', pr: 1355,
    copy: ['Fixed Table.append so it preserves field values across byte orders and copies the correct rows from strided NumPy views.', '修复 Table.append 写入问题。跨字节序时保留字段值，从带步长的 NumPy 视图中复制正确的行。']
  },
  {
    name: 'python-quantities', repo: 'python-quantities/python-quantities', pr: 275,
    release: '0.17.0', path: 'v0.17.0/CHANGES.rst#L14',
    copy: ['Corrected a 1,000× conversion error. One pond, or gram-force, is 0.00980665 newtons.', '修正了相差 1,000 倍的换算错误。1 克力（pond）等于 0.00980665 牛顿。']
  },
  {
    name: 'h5netcdf', repo: 'h5netcdf/h5netcdf', pr: 327,
    release: '1.8.3', path: 'v1.8.3/CHANGELOG.rst#L7',
    copy: ['Fixed a TypeError when reading HDF5 attributes that refer to an object or a region.', '修复读取 HDF5 对象引用和区域引用属性时触发的 TypeError。']
  },
  {
    name: 'netCDF4-Python', repo: 'Unidata/netcdf4-python', pr: 1503,
    release: '1.7.5', path: 'v1.7.5rel/Changelog#L7',
    copy: ['Preserved numeric attributes when writing arrays with a byte order different from the host machine’s.', '修复写入数值属性时，数组与本机字节序不同导致的数值变化。']
  },
  {
    name: 'cftime', repo: 'Unidata/cftime', pr: 420,
    release: '1.6.6.1', path: 'v1.6.6.1rel/Changelog#L3-L4',
    copy: ['Kept year zero in idealised calendars even when the caller passes has_year_zero=False.', '即使调用时传入 has_year_zero=False，理想化日历也能保留第 0 年。']
  }
];

const research = [
  ['QuadAudit','docs/reproducibility.md#L34-L47',
    'In 183 of 504 designed integration tests, always returning zero met the absolute error target of 10⁻⁸. In 93 of those, the exact answer was nonzero.',
    '在 504 个专门设计的积分算例中，直接返回 0 就能在 183 个算例中满足 10⁻⁸ 的绝对误差要求，其中 93 个的精确结果并不为 0。'],
  ['RestartWitness','experiments/historical/openmm_cpu_rng/README.md#L23-L42',
    'Replayed a historical OpenMM 8.2 CPU issue. A simulation matched its checkpoint at step 100 and diverged one step later.',
    '复现 OpenMM 8.2 在 CPU 上的一个历史问题。第 100 步恢复时与检查点完全一致，第 101 步就出现了偏差。'],
  ['JSONCliff','examples/api-response.json',
    'Run 9007199254740993 through a JavaScript JSON round trip. The last digit changes to 2, which changes the ID itself.',
    '让 JavaScript 读取 JSON 里的编号 9007199254740993 再写回，最后一位就变成了 2，编号也跟着变了。'],
  ['CoordGuard','README.md#L32-L44',
    'Compare coordinate grids that differ by a billionth at one point. Exact alignment drops that point. A tolerance of 10⁻⁸ admits a complete pairing.',
    '两套坐标只有一个点相差十亿分之一。精确对齐会舍去这个点，容差设为 10⁻⁸ 时则可以全部配对。'],
  ['GVarLink','README.md#L13-L43',
    'Subtract two readings that share a calibration error. The shared error cancels. Treating the errors as independent gives a variance of 8 in this example.',
    '两个读数相减时，共用的校准误差会抵消。把误差当成彼此独立，这个例子里差值的方差就变成了 8。'],
  ['DimSleuth','README.md#L9-L19',
    'Adding vt and at mixes length and speed. Replacing at with at² fixes the units, but a unit check alone misses the factor of ½.',
    'vt + at 把长度与速度加在了一起。改成 vt + at² 后单位对了，但仅靠量纲检查仍看不出漏掉的 ½。']
];
