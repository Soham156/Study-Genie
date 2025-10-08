const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

class ApiService {
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Upload failed');
    }
    
    return response.json();
  }
  
  async generateSummary(fileId, summaryType = 'standard') {
    const response = await fetch(`${API_BASE_URL}/summaries/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileId, summaryType }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Summary generation failed');
    }
    
    return response.json();
  }
  
  async getSummary(fileId, summaryType = 'standard') {
    const response = await fetch(`${API_BASE_URL}/summaries/${fileId}?summaryType=${summaryType}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null; // Summary doesn't exist yet
      }
      const error = await response.json();
      throw new Error(error.error || 'Failed to get summary');
    }
    
    return response.json();
  }
  
  async generateQuiz(fileId, questionCount = 5, difficulty = 'medium') {
    const response = await fetch(`${API_BASE_URL}/quizzes/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileId, questionCount, difficulty }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Quiz generation failed');
    }
    
    return response.json();
  }
  
  async getQuiz(fileId) {
    const response = await fetch(`${API_BASE_URL}/quizzes/${fileId}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null; // Quiz doesn't exist yet
      }
      const error = await response.json();
      throw new Error(error.error || 'Failed to get quiz');
    }
    
    return response.json();
  }
  
  async submitQuiz(quizId, answers) {
    const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ answers }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Quiz submission failed');
    }
    
    return response.json();
  }
  
  async generateFlashcards(fileId, cardCount = 10) {
    const response = await fetch(`${API_BASE_URL}/flashcards/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileId, cardCount }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Flashcard generation failed');
    }
    
    return response.json();
  }
  
  async getFlashcards(fileId) {
    const response = await fetch(`${API_BASE_URL}/flashcards/${fileId}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null; // Flashcards don't exist yet
      }
      const error = await response.json();
      throw new Error(error.error || 'Failed to get flashcards');
    }
    
    return response.json();
  }
  
  async updateFlashcardProgress(flashcardId, cardId, difficulty, lastReviewed) {
    const response = await fetch(`${API_BASE_URL}/flashcards/${flashcardId}/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ cardId, difficulty, lastReviewed }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update progress');
    }
    
    return response.json();
  }
  
  async checkHealth() {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.json();
  }
  
  async generateMindMap(fileId) {
    const response = await fetch(`${API_BASE_URL}/mindmap/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileId }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Mind map generation failed');
    }
    
    return response.json();
  }

  // Contest API methods
  async getActiveContests() {
    const response = await fetch(`${API_BASE_URL}/contests/active`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get active contests');
    }
    
    return response.json();
  }

  async createContest(contestData) {
    const response = await fetch(`${API_BASE_URL}/contests/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(contestData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create contest');
    }
    
    return response.json();
  }

  async joinContestByCode(contestCode, userId, username) {
    const response = await fetch(`${API_BASE_URL}/contests/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ contestCode, userId, username }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to join contest');
    }
    
    return response.json();
  }

  async getContestDetails(contestId) {
    const response = await fetch(`${API_BASE_URL}/contests/${contestId}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get contest details');
    }
    
    return response.json();
  }

  async getContestQuestions(contestId, userId) {
    const response = await fetch(`${API_BASE_URL}/contests/${contestId}/questions?userId=${userId}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get contest questions');
    }
    
    return response.json();
  }

  async submitContestAnswers(contestId, userId, answers) {
    const response = await fetch(`${API_BASE_URL}/contests/${contestId}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, answers }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to submit contest answers');
    }
    
    return response.json();
  }

  async getContestLeaderboard(contestId) {
    const response = await fetch(`${API_BASE_URL}/contests/${contestId}/leaderboard`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get contest leaderboard');
    }
    
    return response.json();
  }

  async getGlobalLeaderboard() {
    const response = await fetch(`${API_BASE_URL}/contests/global/leaderboard`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get global leaderboard');
    }
    
    return response.json();
  }

  async joinContest(contestId) {
    const response = await fetch(`${API_BASE_URL}/contests/active`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get active contests');
    }
    
    return response.json();
  }

  async getLeaderboard(type = 'global') {
    const response = await fetch(`${API_BASE_URL}/contests/global/leaderboard`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get leaderboard');
    }
    
    return response.json();
  }

  async getUserAchievements(userId) {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/achievements`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get achievements');
    }
    
    return response.json();
  }

  async generatePPTQuestions(fileId, questionType = 'mixed') {
    const response = await fetch(`${API_BASE_URL}/ppt/questions/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileId, questionType }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'PPT question generation failed');
    }
    
    return response.json();
  }

  async getPPTQuestions(fileId) {
    const response = await fetch(`${API_BASE_URL}/ppt/questions/${fileId}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      const error = await response.json();
      throw new Error(error.error || 'Failed to get PPT questions');
    }
    
    return response.json();
  }

  async answerPPTQuestion(fileId, question) {
    const response = await fetch(`${API_BASE_URL}/ppt/answer-question`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileId, question }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to answer question');
    }
    
    return response.json();
  }
}

const apiService = new ApiService();

export default apiService;
