import React, { useState, useEffect } from 'react';

const RecipeRecommendationApp = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Spoonacular API 키 (실제 사용시 환경변수로 관리하세요)
  const API_KEY = '9454e0b81de545f584f83d3888b2fd0b'; // 여기에 실제 API 키를 입력하세요

  // 카테고리 매핑 (Spoonacular 다이어트 타입과 매칭)
  const dietTypes = [
    'all', 'gluten free', 'ketogenic', 'vegetarian', 
    'lacto-vegetarian', 'ovo-vegetarian', 'vegan', 'pescetarian'
  ];

  // API에서 레시피 데이터 가져오기
  const fetchRecipes = async (query = '', diet = '') => {
    setLoading(true);
    setError('');
    
    try {
      let url = `https://api.spoonacular.com/recipes/complexSearch?apiKey=${API_KEY}&number=12&addRecipeInformation=true`;
      
      if (query) {
        url += `&query=${encodeURIComponent(query)}`;
      }
      
      if (diet && diet !== 'all') {
        url += `&diet=${encodeURIComponent(diet)}`;
      }

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`API 요청 실패: ${response.status}`);
      }
      
      const data = await response.json();
      setRecipes(data.results || []);
    } catch (err) {
      console.error('레시피 데이터 로딩 에러:', err);
      setError('레시피 데이터를 불러오는데 실패했습니다. 잠시 후 다시 시도해주세요.');
      // 에러시 모의 데이터 표시
      setRecipes(getMockRecipes());
    } finally {
      setLoading(false);
    }
  };

  // 초기 레시피 로딩
  useEffect(() => {
    fetchRecipes();
  }, []);

  // 검색어나 카테고리 변경시 재검색
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchRecipes(searchTerm, selectedCategory);
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm, selectedCategory]);

  // 찜한 레시피 필터링
  const filteredRecipes = showFavorites 
    ? recipes.filter(recipe => favorites.includes(recipe.id))
    : recipes;

  // 찜하기 토글
  const toggleFavorite = (recipeId) => {
    setFavorites(prev => 
      prev.includes(recipeId) 
        ? prev.filter(id => id !== recipeId)
        : [...prev, recipeId]
    );
  };

  // 난이도 색상 반환
  const getDifficultyColor = (difficulty) => {
    switch(difficulty?.toLowerCase()) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // 모의 데이터 (API 에러시 사용)
  const getMockRecipes = () => [
    {
      id: 1,
      title: "Classic Tomato Pasta",
      readyInMinutes: 20,
      healthScore: 75,
      difficulty: "easy",
      image: "https://placehold.co/300x200/ff6b6b/white?text=Tomato+Pasta",
      summary: "A classic Italian pasta with fresh tomatoes and basil.",
      diets: ["vegetarian"]
    },
    {
      id: 2,
      title: "Kimchi Fried Rice",
      readyInMinutes: 15,
      healthScore: 65,
      difficulty: "easy",
      image: "https://placehold.co/300x200/4ecdc4/white?text=Kimchi+Fried+Rice",
      summary: "Delicious Korean fried rice with spicy kimchi.",
      diets: []
    },
    {
      id: 3,
      title: "Grilled Salmon with Herbs",
      readyInMinutes: 25,
      healthScore: 90,
      difficulty: "medium",
      image: "https://placehold.co/300x200/45b7d1/white?text=Grilled+Salmon",
      summary: "Fresh salmon grilled to perfection with aromatic herbs.",
      diets: ["pescetarian", "gluten free"]
    },
    {
      id: 4,
      title: "Vegan Buddha Bowl",
      readyInMinutes: 30,
      healthScore: 95,
      difficulty: "easy",
      image: "https://placehold.co/300x200/96ceb4/white?text=Buddha+Bowl",
      summary: "Colorful and nutritious vegan bowl with quinoa and vegetables.",
      diets: ["vegan", "vegetarian", "gluten free"]
    },
    {
      id: 5,
      title: "Chicken Tikka Masala",
      readyInMinutes: 45,
      healthScore: 70,
      difficulty: "medium",
      image: "https://placehold.co/300x200/ffeaa7/white?text=Tikka+Masala",
      summary: "Creamy and flavorful Indian curry with tender chicken pieces.",
      diets: []
    },
    {
      id: 6,
      title: "Greek Salad",
      readyInMinutes: 10,
      healthScore: 85,
      difficulty: "easy",
      image: "https://placehold.co/300x200/74b9ff/white?text=Greek+Salad",
      summary: "Fresh Mediterranean salad with feta cheese and olives.",
      diets: ["vegetarian", "gluten free"]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">🍳</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Cookify</h1>
                <p className="text-sm text-gray-600">Spoonacular API 기반 레시피 추천</p>
              </div>
            </div>
            <button 
              onClick={() => setShowFavorites(!showFavorites)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                showFavorites 
                  ? 'bg-red-500 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              ❤️ 찜한 레시피 {favorites.length > 0 && `(${favorites.length})`}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="레시피나 재료를 검색하세요..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {dietTypes.map(type => (
                <button
                  key={type}
                  onClick={() => setSelectedCategory(type)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors text-sm ${
                    selectedCategory === type
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type === 'all' ? '전체' : type}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center mb-8">
            <div className="text-red-500 text-2xl mb-2">⚠️</div>
            <h3 className="text-lg font-medium text-red-800 mb-2">{error}</h3>
            <p className="text-red-600">모의 데이터를 표시합니다.</p>
          </div>
        )}

        {/* Recipe Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecipes.map(recipe => (
            <div key={recipe.id} className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden hover:shadow-md transition-shadow">
              <div className="relative">
                <img 
                  src={recipe.image || "https://placehold.co/300x200/cccccc/ffffff?text=No+Image"} 
                  alt={recipe.title}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.target.src = "https://placehold.co/300x200/cccccc/ffffff?text=No+Image";
                  }}
                />
                <button
                  onClick={() => toggleFavorite(recipe.id)}
                  className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                >
                  <span className={`${favorites.includes(recipe.id) ? 'text-red-500' : 'text-gray-400'} text-xl`}>
                    {favorites.includes(recipe.id) ? '❤️' : '🤍'}
                  </span>
                </button>
                <div className="absolute bottom-3 left-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(recipe.difficulty)}`}>
                    {recipe.difficulty || 'medium'}
                  </span>
                </div>
              </div>
              
              <div className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{recipe.title}</h3>
                  <span className="text-sm text-gray-500">{recipe.readyInMinutes}분</span>
                </div>
                
                <p className="text-sm text-gray-600 mb-3 line-clamp-2" 
                   dangerouslySetInnerHTML={{ 
                     __html: recipe.summary || '맛있는 레시피입니다.' 
                   }}>
                </p>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex flex-wrap gap-1">
                    {recipe.diets?.slice(0, 2).map((diet, index) => (
                      <span key={index} className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
                        {diet}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center">
                    <span className="text-xs text-gray-500">❤️ {recipe.healthScore || 50}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {!loading && filteredRecipes.length === 0 && !error && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🍳</div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">레시피를 찾을 수 없습니다</h3>
            <p className="text-gray-600">다른 검색어나 카테고리를 시도해보세요</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeRecommendationApp;