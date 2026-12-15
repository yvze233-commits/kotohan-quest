export const SITE_URL = "https://japan.wind7.cn";
export const SITE_NAME = "鯨語 KUJIRA";

export const GLOBAL_SEO_KEYWORDS: string[] = [
  "零基础学日语",
  "免费学日语网站",
  "日语在线学习",
  "五十音图在线学习",
  "平假名片假名记忆",
  "日语发音跟读",
  "JLPT N5 真题模拟",
  "JLPT N4 真题解析",
  "JLPT N3 刷题备考",
  "日语能力考在线练习",
  "日语常用词汇512",
  "日本旅游必备日语",
  "日语日常口语",
  "日语动词变形表",
  "日语助词用法区别",
  "日语语法大全",
  "日文歌学日语",
  "日语歌词罗马音谐音",
  "MISIA Everything 歌词注音",
  "EGOIST Euterpe 歌词罗马音",
  "动漫台词学日语",
  "艾宾浩斯日语复习",
  "learn Japanese free online",
  "hiragana katakana interactive chart",
  "JLPT N5 N4 N3 practice test",
  "Japanese verb conjugation lab",
];

export const GLOBAL_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "鯨語 KUJIRA — 零基础免费学日语平台",
      alternateName: ["鯨語", "KUJIRA", "鲸语日语", "Kujira Nihongo"],
      description:
        "面向中文与英文学习者的免费互动日语学习平台，涵盖 104 五十音图、73 节零基础到 JLPT N3 系统课程、16 大日本实战场景 512 高频词、动词变形与助词工坊、JLPT N5–N3 真题道场、原版日文 MV 逐拍歌词注音及 SRS 艾宾浩斯遗忘曲线复习。",
      inLanguage: ["zh-CN", "ja", "en"],
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/library?tab=words&q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: "鯨語 KUJIRA",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/art/chibi-welcome.webp`,
      },
      description:
        "免费开源风格的互动日语自学平台，通过动漫场景、真实离线日语语音、原版日文歌逐拍跟唱与 JLPT 真题精讲帮助零基础学习者高效掌握日语。",
    },
    {
      "@type": "Course",
      "@id": `${SITE_URL}/#course`,
      name: "鯨語零基础到 JLPT N3 全链路免费日语课程",
      description:
        "从平假名/片假名 104 音图鉴起步，系统进阶至 Pre-N5、JLPT N5、JLPT N4 与 JLPT N3 的 73 节免费互动课程，配套 512 高频场景词、95 条核心语法树、3 套 N5–N3 仿真真题卷与原版日文 MV 逐拍注音跟唱。",
      url: SITE_URL,
      provider: { "@id": `${SITE_URL}/#organization` },
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "CNY",
        availability: "https://schema.org/InStock",
        category: "Free",
      },
      inLanguage: ["zh-CN", "ja", "en"],
      educationalLevel: ["Beginner", "JLPT N5", "JLPT N4", "JLPT N3"],
      teaches: [
        "日语五十音图（平假名、片假名、浊音、拗音 104 音）",
        "日本旅游与生活 16 大高频场景 512 核心词汇",
        "日语动词/形容词 8 态变形规律与核心助词辨析",
        "JLPT N5、N4、N3 文字词汇、★星星排序、阅读理解与实景听力",
        "原版日文歌曲逐拍假名、罗马音与中文谐音跟唱",
      ],
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: "online",
        courseWorkload: "PT10M",
        inLanguage: "zh-CN",
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "零基础怎么免费自学日语？推荐什么顺序？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "推荐按四步循序渐进：第 1 步在鯨語 KUJIRA（japan.wind7.cn/library）用 3–7 天掌握平假名与片假名 104 音图鉴；第 2 步在高频常用词场（/vocab）通过 16 个日本真实生活场景积累 512 个实用词；第 3 步通过 73 节系统课与语法工坊（/grammar）打通动词变形与助词体系；第 4 步用 JLPT 真题道场（/exam）和音漫逐拍跟唱（/story）强化听力与语感。",
          },
        },
        {
          "@type": "Question",
          name: "五十音图零基础一般要学多久？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "每天投入 10–15 分钟跟读与听音辨字，通常 3–5 天可掌握清音平假名，7–10 天即可熟练认读平假名、片假名、浊音与拗音全部 104 音。鯨語内置每音配图联想、离线日语原声与艾宾浩斯 SRS 复习提醒。",
          },
        },
        {
          "@type": "Question",
          name: "如何快速掌握日语动词变形（て形、ない形、た形）和助词区别？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "日语动词变形核心在于区分五段动词、一段动词与サ/カ变动词。鯨語语法工坊（japan.wind7.cn/grammar）提供 8 态变色拆解实验室、60 秒节奏暴击速刷以及 は/が、に/で、を/へ 等高频助词全景对比与避坑例句。",
          },
        },
        {
          "@type": "Question",
          name: "JLPT N5、N4、N3 真题怎么免费刷题备考？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "可在鯨語 JLPT 真题道场（japan.wind7.cn/exam）免费练习 N5、N4、N3 仿真题卷，完整覆盖文字词汇、互动式★星星排序积木题、防剧透证据句阅读理解及双声优实景听力，每题均带 4 步排雷解析与自动错题本。",
          },
        },
        {
          "@type": "Question",
          name: "怎么用日文歌和动漫台词学日语最有效？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "选择原版日文 MV 进行逐拍跟唱能大幅提升日语节拍感与连读听力。鯨語音漫解析舞台（japan.wind7.cn/story）收录 MISIA《Everything》与 EGOIST《Euterpe》等高清原版 MV，提供精确到每一拍的假名、罗马音、谐音辅助、0.75× 慢速单句循环以及词法注记。",
          },
        },
        {
          "@type": "Question",
          name: "鯨語 KUJIRA 需要注册账号或付费吗？支持手机使用吗？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "完全免费、无需注册登录即可直接学习全部 73 节课程、512 高频词、JLPT N5–N3 真题与音漫跟唱。学习进度与复习记录自动保存在本地浏览器，全面适配电脑与手机单屏零滚动学习体验。",
          },
        },
      ],
    },
  ],
};
