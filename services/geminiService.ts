import { GoogleGenAI } from '@google/genai';
import { InternalDatabase } from '../types';

// Initialize GoogleGenAI with the user-provided API key.
const createGeminiClient = () => new GoogleGenAI({ apiKey: 'AIzaSyAm2zPRX59rNq_AELEZ9_NdF4qJw5XM_sI' });

// B. Cơ sở Dữ liệu Nội bộ (Integrated Knowledge Base)
const internalDatabase: InternalDatabase = {
  courseDifficulty: {
    'tiếng anh': {
      all: { total: 3655, under5: 820, _5to8: 1608, over8: 1227, under5Pct: 22, _5to8Pct: 44, over8Pct: 34 },
      dtts: { total: 592, under5: 135, _5to8: 272, over8: 185, under5Pct: 23, _5to8Pct: 46, over8Pct: 31 },
    },
    'triết học mác-lênin': {
      all: { total: 3655, under5: 861, _5to8: 1746, over8: 1048, under5Pct: 24, _5to8Pct: 48, over8Pct: 29 },
      dtts: { total: 592, under5: 119, _5to8: 289, over8: 184, under5Pct: 20, _5to8Pct: 49, over8Pct: 31 },
    },
  },
  scholarshipInfo: {
    'kỳ này': 'Hạn nộp học bổng: 30/11/2024.',
    'chung': 'Thông tin học bổng và trao đổi sinh viên: https://ussh.vnu.edu.vn/vi/sinh-vien/hoc-bong-trao-doi-sinh-vien/',
  },
  internationalCooperation: 'Thông tin chương trình hợp tác quốc tế: https://ussh.vnu.edu.vn/vi/doi-ngoai/',
  studentActivities: 'Thông tin hoạt động Đoàn - Hội, CLB: https://ussh.vnu.edu.vn/vi/sinh-vien/doan-thanh-nien-hoi-sinh-vien/',
  universitySkills: {
    'ghi chép': 'Gợi ý phương pháp ghi chép hiệu quả: Cornell Notes, Sketchnoting.',
    'thuyết trình': 'Để thuyết trình tốt: chuẩn bị cấu trúc rõ ràng, luyện tập tự tin, tương tác khán giả.',
    'học tập': 'Gợi ý phương pháp học tập hiệu quả: Pomodoro (quản lý thời gian), Feynman (hiểu sâu vấn đề).',
  },
  defaultNoData: 'Hiện chưa có dữ liệu về vấn đề này. Vui lòng liên hệ phòng Đào tạo.',
};

// A. Quy tắc Đánh giá Độ khó Môn học
const assessCourseDifficulty = (courseName: string): string => {
  const courseData = internalDatabase.courseDifficulty[courseName.toLowerCase()];
  if (!courseData) {
    return internalDatabase.defaultNoData;
  }

  const { all, dtts } = courseData;
  let difficulty: string;

  // Determine difficulty based on rules
  if (all.over8Pct > 50) {
    difficulty = 'DỄ';
  } else if (all.over8Pct > 30) {
    difficulty = 'KHÔNG QUÁ KHÓ';
  } else if (all.under5Pct > 50) {
    difficulty = 'RẤT KHÓ';
  } else {
    difficulty = 'KHÓ';
  }

  // Build the detailed statistics string
  const capitalizedCourseName = courseName.charAt(0).toUpperCase() + courseName.slice(1);
  let result = `**Thống kê điểm môn ${capitalizedCourseName} (2 năm gần nhất):**\n\n`;
  result += `*   **Toàn trường (${all.total} sinh viên):**\n`;
  result += `    *   Dưới 5: ${all.under5} (${all.under5Pct}%)\n`;
  result += `    *   5 đến dưới 8: ${all._5to8} (${all._5to8Pct}%)\n`;
  result += `    *   Trên 8: ${all.over8} (${all.over8Pct}%)\n\n`;

  if (dtts) {
    result += `*   **Sinh viên DTTS (${dtts.total} sinh viên):**\n`;
    result += `    *   Dưới 5: ${dtts.under5} (${dtts.under5Pct}%)\n`;
    result += `    *   5 đến dưới 8: ${dtts._5to8} (${dtts._5to8Pct}%)\n`;
    result += `    *   Trên 8: ${dtts.over8} (${dtts.over8Pct}%)\n\n`;
  }

  // Add the final assessment
  result += `➡️ **Đánh giá độ khó:** **${difficulty}** (dựa trên tỷ lệ ${all.over8Pct}% sinh viên toàn trường đạt điểm trên 8).`;

  // Add comparison for DTTS students
  if (dtts) {
    const under5Comment = dtts.under5Pct < all.under5Pct ? 'tốt hơn' : (dtts.under5Pct > all.under5Pct ? 'kém hơn' : 'tương đương');
    const _5to8Comment = dtts._5to8Pct > all._5to8Pct ? 'tốt hơn' : (dtts._5to8Pct < all._5to8Pct ? 'kém hơn' : 'tương đương');
    const over8Comment = dtts.over8Pct > all.over8Pct ? 'tốt hơn' : (dtts.over8Pct < all.over8Pct ? 'kém hơn' : 'tương đương');

    result += `\n\n**Nhận xét:** So với mặt bằng chung, kết quả của sinh viên DTTS có phần:\n`;
    result += `  - Tỷ lệ điểm dưới 5: **${under5Comment}**\n`;
    result += `  - Tỷ lệ điểm 5-8: **${_5to8Comment}**\n`;
    result += `  - Tỷ lệ điểm trên 8: **${over8Comment}**`;
  }

  return result.trim();
};


export const getBotResponse = async (userMessage: string): Promise<string> => {
  const lowerCaseMessage = userMessage.toLowerCase().trim();
  let responseText: string = '';

  // Priority 1: Course Difficulty Check with robust keyword matching
  const courseKeywords: { [key: string]: string[] } = {
    'tiếng anh': ['tiếng anh', 'english'],
    'triết học mác-lênin': ['triết học', 'triết', 'mác-lênin'],
  };

  let foundCourseKey: string | undefined;

  for (const dbKey in courseKeywords) {
    if (courseKeywords[dbKey].some(keyword => lowerCaseMessage.includes(keyword))) {
      foundCourseKey = dbKey;
      break;
    }
  }

  if (foundCourseKey && (lowerCaseMessage.includes('khó') || lowerCaseMessage.includes('dễ'))) {
    responseText = assessCourseDifficulty(foundCourseKey);
  }

  // Priority 2: Hardcoded keywords
  if (!responseText) {
    if (lowerCaseMessage.includes('học bổng')) {
      responseText = (lowerCaseMessage.includes('hạn nộp') || lowerCaseMessage.includes('kỳ này'))
        ? internalDatabase.scholarshipInfo['kỳ này']
        : internalDatabase.scholarshipInfo['chung'];
    } else if (lowerCaseMessage.includes('hợp tác quốc tế')) {
      responseText = internalDatabase.internationalCooperation;
    } else if (lowerCaseMessage.includes('clb') || lowerCaseMessage.includes('đoàn hội') || lowerCaseMessage.includes('hoạt động sinh viên')) {
      responseText = internalDatabase.studentActivities;
    } else if (lowerCaseMessage.includes('ghi chép')) {
      responseText = internalDatabase.universitySkills['ghi chép'];
    } else if (lowerCaseMessage.includes('thuyết trình')) {
      responseText = internalDatabase.universitySkills['thuyết trình'];
    } else if (lowerCaseMessage.includes('cách học') || lowerCaseMessage.includes('phương pháp học')) {
      responseText = internalDatabase.universitySkills['học tập'];
    }
  }

  // Priority 3: Fallback to Gemini for all other school and learning questions
  if (!responseText) {
    try {
      const ai = createGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: userMessage,
        config: {
          systemInstruction: 'Bạn là Chatbot Edu, một trợ lý học thuật AI thân thiện và chuyên nghiệp của Trường Đại học Khoa học Xã hội và Nhân văn, đơn vị thành viên của Đại học Quốc gia Hà Nội (website: https://ussh.vnu.edu.vn/). Vai trò của bạn là trả lời các câu hỏi của sinh viên về mọi chủ đề liên quan đến thông tin trường và học tập. Hãy cung cấp câu trả lời hữu ích, chính xác và rõ ràng.',
        },
      });
      responseText = response.text || internalDatabase.defaultNoData;
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      responseText = 'Hệ thống đang gặp sự cố. Vui lòng thử lại sau.';
    }
  }

  return responseText.trim();
};
