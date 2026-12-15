export interface WordUsageScenario {
  /** 场景短标签，如「🍜 餐厅叫服务员」「🌸 夸朋友温柔」 */
  scene: string;
  /** 语气/使用场合标签，如「朋友口语」「礼貌通用」「旅行救命」「动漫高频」 */
  register: string;
  /** 自然地道日语例句 */
  jp: string;
  /** 全假名注音（用于朗读匹配离线 3.0 MP3 与初学者拼读） */
  kana: string;
  /** 自然中文意译 */
  zh: string;
  /** 像真人老师聊天一样的细腻讲解：何时用、语气轻重、文化/避坑提示 */
  nuance: string;
  /** 场景专属配图路径（如 /art/scenarios/w-sumimasen-waiter.webp 或 /art/words/xxx.webp） */
  image: string;
}

export interface WordScenarioPack {
  /** 可选：覆写/补充场景①的温暖口语化细讲，让默认例句也摆脱教科书僵硬感 */
  primaryScene: string;
  primaryRegister: string;
  primaryNuance: string;
  /** 额外 2 个截然不同的真实生活场景（每个均带独立场景插画 + 独立 3.0 语音） */
  extras: [WordUsageScenario, WordUsageScenario];
}
