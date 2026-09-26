/* Shared bilingual article metadata and relevance ranking. */
(() => {
  const catalog = [
  {
    "slug": "du-lich-phu-quoc-nhom",
    "category": "guide",
    "tags": [
      "country:vn",
      "place:phuquoc",
      "group",
      "beach",
      "planning"
    ],
    "related": [
      "du-lich-viet-nam-theo-mua",
      "hidden-gems-da-lat",
      "hoi-an-da-nang-4-days"
    ],
    "image": "/assets/journal/du-lich-phu-quoc-nhom.webp",
    "en": {
      "title": "A Phu Quoc Group Trip: A Warm, Useful Guide for Friends",
      "label": "Guide"
    },
    "vi": {
      "title": "Du lịch Phú Quốc nhóm bạn: cẩm nang đi cho vui và trọn vẹn",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "lan-dau-xuat-ngoai",
    "category": "guide",
    "tags": [
      "international",
      "flights",
      "visa",
      "planning"
    ],
    "related": [
      "visa-schengen-de-hon-ban-nghi",
      "kinh-nghiem-transit-qua-canh",
      "solo-trip"
    ],
    "image": "/assets/journal/lan-dau-xuat-ngoai.webp",
    "en": {
      "title": "Heading abroad for the first time? Here's what to keep in mind",
      "label": "Guide"
    },
    "vi": {
      "title": "Lần đầu tiên xuất ngoại, cần lưu ý điều gì?",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "hidden-gems-da-lat",
    "category": "guide",
    "tags": [
      "country:vn",
      "place:dalat",
      "slow",
      "nature"
    ],
    "related": [
      "dalat-3-days",
      "healing-xa-stress",
      "du-lich-viet-nam-theo-mua"
    ],
    "image": "/assets/journal/hidden-gems-da-lat.webp",
    "en": {
      "title": "Hidden Gems in Da Lat: A Love Letter to the Quieter Side",
      "label": "Guide"
    },
    "vi": {
      "title": "Hidden gems ở Đà Lạt: lá thư cho một Đà Lạt yên tĩnh hơn",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "du-lich-viet-nam-theo-mua",
    "category": "guide",
    "tags": [
      "country:vn",
      "seasons",
      "planning",
      "nature"
    ],
    "related": [
      "hidden-gems-da-lat",
      "dalat-3-days",
      "lan-dau-xuat-ngoai"
    ],
    "image": "/assets/journal/du-lich-viet-nam-theo-mua.webp",
    "en": {
      "title": "Traveling Vietnam Season by Season",
      "label": "Guide"
    },
    "vi": {
      "title": "Du lịch Việt Nam theo mùa",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "visa-schengen-de-hon-ban-nghi",
    "category": "visa",
    "tags": [
      "country:europe",
      "place:schengen",
      "visa",
      "international"
    ],
    "related": [
      "visa-schengen-faq",
      "visa-schengen-multiple",
      "lan-dau-xuat-ngoai"
    ],
    "image": "/assets/journal/visa-schengen-de-hon-ban-nghi.webp",
    "en": {
      "title": "The Europe (Schengen) visa, easier than you think",
      "label": "Visa"
    },
    "vi": {
      "title": "Visa châu Âu (Schengen), dễ hơn bạn nghĩ",
      "label": "Visa"
    }
  },
  {
    "slug": "solo-trip",
    "category": "story",
    "tags": [
      "solo",
      "slow",
      "wellbeing",
      "planning"
    ],
    "related": [
      "healing-xa-stress",
      "hidden-gems-da-lat",
      "lan-dau-xuat-ngoai"
    ],
    "image": "/assets/journal/solo-trip.webp",
    "en": {
      "title": "Solo trip: the quiet joys worth trying once",
      "label": "Story"
    },
    "vi": {
      "title": "Solo trip và những điều thú vị bạn nên thử một lần",
      "label": "Câu chuyện"
    }
  },
  {
    "slug": "visa-schengen-faq",
    "category": "visa",
    "tags": [
      "country:europe",
      "place:schengen",
      "visa",
      "international"
    ],
    "related": [
      "visa-schengen-de-hon-ban-nghi",
      "visa-schengen-multiple",
      "dat-ve-may-bay-xin-visa"
    ],
    "image": "/assets/journal/visa-schengen-faq.webp",
    "en": {
      "title": "Frequently Asked Questions About the Schengen Visa",
      "label": "Visa"
    },
    "vi": {
      "title": "Những câu hỏi thường gặp khi xin visa Schengen",
      "label": "Visa"
    }
  },
  {
    "slug": "healing-xa-stress",
    "category": "story",
    "tags": [
      "wellbeing",
      "slow",
      "nature",
      "beach"
    ],
    "related": [
      "solo-trip",
      "hidden-gems-da-lat",
      "gen-z-mental-health"
    ],
    "image": "/assets/journal/healing-xa-stress.webp",
    "en": {
      "title": "Burned Out After a Hard Month: Where Do You Go to Heal?",
      "label": "Story"
    },
    "vi": {
      "title": "Xả stress sau một tháng vất vả, healing ở đâu?",
      "label": "Câu chuyện"
    }
  },
  {
    "slug": "e-visa-an-do",
    "category": "visa",
    "tags": [
      "country:india",
      "visa",
      "international"
    ],
    "related": [
      "visa-schengen-faq",
      "lan-dau-xuat-ngoai",
      "kinh-nghiem-transit-qua-canh"
    ],
    "image": "/assets/journal/e-visa-an-do.webp",
    "en": {
      "title": "A simple guide to the India tourist e-visa",
      "label": "Visa"
    },
    "vi": {
      "title": "Hướng dẫn làm e-visa Ấn Độ",
      "label": "Visa"
    }
  },
  {
    "slug": "lan-bien-luu-y",
    "category": "guide",
    "tags": [
      "beach",
      "diving",
      "safety"
    ],
    "related": [
      "du-lich-viet-nam-theo-mua",
      "healing-xa-stress",
      "solo-trip"
    ],
    "image": "/assets/journal/lan-bien-luu-y.webp",
    "en": {
      "title": "Diving and the things worth knowing first",
      "label": "Guide"
    },
    "vi": {
      "title": "Lặn biển và những điều cần lưu ý",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "visa-schengen-multiple",
    "category": "visa",
    "tags": [
      "country:europe",
      "place:schengen",
      "visa",
      "international"
    ],
    "related": [
      "visa-schengen-faq",
      "visa-schengen-de-hon-ban-nghi",
      "kinh-nghiem-transit-qua-canh"
    ],
    "image": "/assets/journal/visa-schengen-multiple.webp",
    "en": {
      "title": "The Quiet Power of a Multiple-Entry Schengen Visa You Might Not Know",
      "label": "Visa"
    },
    "vi": {
      "title": "Quyền năng của visa Schengen multiple có thể bạn chưa biết",
      "label": "Visa"
    }
  },
  {
    "slug": "kinh-nghiem-transit-qua-canh",
    "category": "guide",
    "tags": [
      "flights",
      "international",
      "planning"
    ],
    "related": [
      "lan-dau-xuat-ngoai",
      "u-tai-khi-di-may-bay",
      "visa-schengen-multiple"
    ],
    "image": "/assets/journal/kinh-nghiem-transit-qua-canh.webp",
    "en": {
      "title": "A friendly guide to layovers and transit",
      "label": "Guide"
    },
    "vi": {
      "title": "Chia sẻ kinh nghiệm khi transit (quá cảnh)",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "gen-z-mental-health",
    "category": "story",
    "tags": [
      "wellbeing",
      "slow"
    ],
    "related": [
      "healing-xa-stress",
      "solo-trip",
      "du-lich-viet-nam-theo-mua"
    ],
    "image": "/assets/journal/gen-z-mental-health.webp",
    "en": {
      "title": "Why do young people seem to face more mental-health struggles today?",
      "label": "Story"
    },
    "vi": {
      "title": "Vì sao giới trẻ ngày càng gặp nhiều vấn đề về sức khỏe tinh thần?",
      "label": "Câu chuyện"
    }
  },
  {
    "slug": "dat-ve-may-bay-xin-visa",
    "category": "visa",
    "tags": [
      "flights",
      "visa",
      "international",
      "planning"
    ],
    "related": [
      "visa-schengen-faq",
      "visa-schengen-de-hon-ban-nghi",
      "lan-dau-xuat-ngoai"
    ],
    "image": "/assets/journal/dat-ve-may-bay-xin-visa.webp",
    "en": {
      "title": "How to book a flight without paying, just to apply for a visa",
      "label": "Visa"
    },
    "vi": {
      "title": "Làm sao đặt vé máy bay không thanh toán để xin visa?",
      "label": "Visa"
    }
  },
  {
    "slug": "u-tai-khi-di-may-bay",
    "category": "guide",
    "tags": [
      "flights",
      "safety"
    ],
    "related": [
      "kinh-nghiem-transit-qua-canh",
      "lan-dau-xuat-ngoai",
      "lan-bien-luu-y"
    ],
    "image": "/assets/journal/u-tai-khi-di-may-bay.webp",
    "en": {
      "title": "What to do when your ears block up on a flight",
      "label": "Guide"
    },
    "vi": {
      "title": "Cần làm gì khi đi máy bay bị ù tai?",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "app-du-lich-nhom",
    "category": "guide",
    "tags": [
      "group",
      "planning",
      "expenses"
    ],
    "related": [
      "group-trip-without-chaos",
      "split-costs-stay-friends",
      "dalat-3-days"
    ],
    "image": "/assets/journal/app-du-lich-nhom.webp",
    "en": {
      "title": "Group travel app: how to plan and split costs",
      "label": "Guide"
    },
    "vi": {
      "title": "App du lịch nhóm: lên kế hoạch và chia tiền cho cả nhóm",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "chuyen-di-tu-video-tiktok-instagram",
    "category": "story",
    "tags": [
      "inspiration",
      "planning",
      "social"
    ],
    "related": [
      "app-du-lich-nhom",
      "group-trip-without-chaos",
      "dalat-3-days"
    ],
    "image": "/assets/journal/chuyen-di-tu-video-tiktok-instagram.webp",
    "en": {
      "title": "From the videos you save to a real trip with friends",
      "label": "Story"
    },
    "vi": {
      "title": "Từ video TikTok, Instagram đã lưu đến chuyến đi thật của cả nhóm",
      "label": "Câu chuyện"
    }
  },
  {
    "slug": "dalat-3-days",
    "category": "trip",
    "tags": [
      "country:vn",
      "place:dalat",
      "slow",
      "nature",
      "itinerary"
    ],
    "related": [
      "hoi-an-da-nang-4-days",
      "bangkok-4-days",
      "seoul-4-days"
    ],
    "image": "/assets/journal/dalat-3-days.webp",
    "en": {
      "title": "Đà Lạt in 3 slow days",
      "label": "Trip Plan"
    },
    "vi": {
      "title": "Đà Lạt 3 ngày thong thả",
      "label": "Lịch trình"
    }
  },
  {
    "slug": "hoi-an-da-nang-4-days",
    "category": "trip",
    "tags": [
      "country:vn",
      "place:hoian",
      "place:danang",
      "beach",
      "itinerary"
    ],
    "related": [
      "dalat-3-days",
      "bangkok-4-days",
      "seoul-4-days"
    ],
    "image": "/assets/journal/hoi-an-da-nang-4-days.webp",
    "en": {
      "title": "Hội An & Đà Nẵng in 4 days",
      "label": "Trip Plan"
    },
    "vi": {
      "title": "Hội An & Đà Nẵng trong 4 ngày",
      "label": "Lịch trình"
    }
  },
  {
    "slug": "bangkok-4-days",
    "category": "trip",
    "tags": [
      "country:thailand",
      "place:bangkok",
      "city",
      "itinerary",
      "international"
    ],
    "related": [
      "dalat-3-days",
      "hoi-an-da-nang-4-days",
      "seoul-4-days"
    ],
    "image": "/assets/journal/bangkok-4-days.webp",
    "en": {
      "title": "Bangkok for first-timers, 4 days",
      "label": "Trip Plan"
    },
    "vi": {
      "title": "Bangkok cho người đi lần đầu, 4 ngày",
      "label": "Lịch trình"
    }
  },
  {
    "slug": "seoul-4-days",
    "category": "trip",
    "tags": [
      "country:korea",
      "place:seoul",
      "city",
      "itinerary",
      "international"
    ],
    "related": [
      "dalat-3-days",
      "hoi-an-da-nang-4-days",
      "bangkok-4-days"
    ],
    "image": "/assets/journal/seoul-4-days.webp",
    "en": {
      "title": "Seoul in 4 friendly days",
      "label": "Trip Plan"
    },
    "vi": {
      "title": "Seoul 4 ngày dễ thương",
      "label": "Lịch trình"
    }
  },
  {
    "slug": "steal-these-itineraries",
    "category": "trip",
    "tags": [
      "planning",
      "inspiration",
      "itinerary"
    ],
    "related": [
      "art-of-the-slow-trip",
      "save-videos-into-trips",
      "group-trip-without-chaos"
    ],
    "image": "/assets/journal/steal-these-itineraries.webp",
    "en": {
      "title": "5 ready-made itineraries you can steal",
      "label": "Trip Plan"
    },
    "vi": {
      "title": "5 lịch trình có sẵn bạn cứ thế mà dùng",
      "label": "Lịch trình"
    }
  },
  {
    "slug": "save-videos-into-trips",
    "category": "guide",
    "tags": [
      "inspiration",
      "planning",
      "social"
    ],
    "related": [
      "group-trip-without-chaos",
      "split-costs-stay-friends",
      "steal-these-itineraries"
    ],
    "image": "/assets/journal/save-videos-into-trips.webp",
    "en": {
      "title": "Turn the videos you save into a real trip",
      "label": "Guide"
    },
    "vi": {
      "title": "Biến video bạn lưu thành một chuyến đi thật",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "group-trip-without-chaos",
    "category": "guide",
    "tags": [
      "group",
      "planning",
      "expenses"
    ],
    "related": [
      "save-videos-into-trips",
      "split-costs-stay-friends",
      "art-of-the-slow-trip"
    ],
    "image": "/assets/journal/group-trip-without-chaos.webp",
    "en": {
      "title": "Plan a group trip without the group-chat chaos",
      "label": "Guide"
    },
    "vi": {
      "title": "Lên kế hoạch nhóm mà không loạn nhóm chat",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "split-costs-stay-friends",
    "category": "guide",
    "tags": [
      "expenses",
      "group",
      "planning"
    ],
    "related": [
      "group-trip-without-chaos",
      "save-videos-into-trips",
      "steal-these-itineraries"
    ],
    "image": "/assets/journal/split-costs-stay-friends.webp",
    "en": {
      "title": "Split travel costs without the awkwardness",
      "label": "Guide"
    },
    "vi": {
      "title": "Chia tiền chuyến đi mà không ngại ngùng",
      "label": "Cẩm nang"
    }
  },
  {
    "slug": "art-of-the-slow-trip",
    "category": "story",
    "tags": [
      "slow",
      "wellbeing",
      "nature"
    ],
    "related": [
      "steal-these-itineraries",
      "group-trip-without-chaos",
      "split-costs-stay-friends"
    ],
    "image": "/assets/journal/art-of-the-slow-trip.webp",
    "en": {
      "title": "The art of the slow, aesthetic trip",
      "label": "Story"
    },
    "vi": {
      "title": "Nghệ thuật của chuyến đi chậm rãi, đẹp đẽ",
      "label": "Câu chuyện"
    }
  },
  {
    "slug": "linh-group-trips",
    "category": "interview",
    "tags": [
      "group",
      "planning",
      "expenses"
    ],
    "related": [
      "dalat-3-days",
      "group-trip-without-chaos",
      "minh-saved-videos"
    ],
    "image": "/assets/journal/linh-group-trips.webp",
    "en": {
      "title": "\"I planned every trip. Now I actually enjoy them.\"",
      "label": "Interview"
    },
    "vi": {
      "title": "\"Tôi lo hết mọi chuyến đi. Giờ tôi mới thật sự tận hưởng.\"",
      "label": "Trò chuyện"
    }
  },
  {
    "slug": "minh-saved-videos",
    "category": "interview",
    "tags": [
      "inspiration",
      "social",
      "planning"
    ],
    "related": [
      "hoi-an-da-nang-4-days",
      "save-videos-into-trips",
      "trang-slow-travel"
    ],
    "image": "/assets/journal/minh-saved-videos.webp",
    "en": {
      "title": "\"My saved folder had 300 videos. I'd been to none of them.\"",
      "label": "Interview"
    },
    "vi": {
      "title": "\"Thư mục lưu của tôi có 300 video. Tôi chưa đến nơi nào.\"",
      "label": "Trò chuyện"
    }
  },
  {
    "slug": "trang-slow-travel",
    "category": "interview",
    "tags": [
      "slow",
      "planning",
      "wellbeing"
    ],
    "related": [
      "bangkok-4-days",
      "art-of-the-slow-trip",
      "khoa-solo-seoul"
    ],
    "image": "/assets/journal/trang-slow-travel.webp",
    "en": {
      "title": "\"Planning used to be a spreadsheet. Now it's part of the fun.\"",
      "label": "Interview"
    },
    "vi": {
      "title": "\"Lên kế hoạch từng là bảng tính. Giờ là một phần của niềm vui.\"",
      "label": "Trò chuyện"
    }
  },
  {
    "slug": "khoa-solo-seoul",
    "category": "interview",
    "tags": [
      "country:korea",
      "place:seoul",
      "solo",
      "international"
    ],
    "related": [
      "seoul-4-days",
      "steal-these-itineraries",
      "linh-group-trips"
    ],
    "image": "/assets/journal/khoa-solo-seoul.webp",
    "en": {
      "title": "\"My first trip abroad alone. The map made me brave.\"",
      "label": "Interview"
    },
    "vi": {
      "title": "\"Chuyến đi nước ngoài đầu tiên một mình. Bản đồ khiến tôi can đảm.\"",
      "label": "Trò chuyện"
    }
  }
];
  function select(currentSlug, excluded = [], limit = 3) {
    const current = catalog.find(story => story.slug === currentSlug);
    if (!current) return [];
    const blocked = new Set([currentSlug, ...excluded]);
    return catalog.filter(story => !blocked.has(story.slug)).map(story => {
      const score = story.tags.reduce((sum, tag) => sum + (current.tags.includes(tag) ? (tag.startsWith('place:') ? 12 : tag.startsWith('country:') ? 3 : ['planning', 'international', 'itinerary'].includes(tag) ? 2 : 5) : 0), 0)
        + (story.category === current.category ? 1 : 0)
        + (current.related.includes(story.slug) ? 2 : 0);
      return { story, score };
    }).filter(item => item.score >= 5)
      .sort((a, b) => b.score - a.score || a.story.slug.localeCompare(b.story.slug))
      .slice(0, limit).map(item => item.story);
  }
  const api = { catalog, select };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.OnePlanRecommendations = api;
})();
