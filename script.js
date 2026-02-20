// ==================== AUTHENTICATION & NAVIGATION ====================

// Check authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    // Only run this on index.html (not on login.html or profile.html)
    if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
        const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        
        if (!currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        // Load user info
        try {
            const user = JSON.parse(currentUser);
            const userAvatar = document.getElementById('userAvatar');
            const userName = document.getElementById('userName');
            
            if (userAvatar) {
                userAvatar.textContent = user.name ? user.name.charAt(0).toUpperCase() : 'U';
            }
            if (userName) {
                userName.textContent = user.name ? user.name.split(' ')[0] : 'User';
            }
            
            // Initialize app
            if (typeof updateCharacterInputs === 'function') updateCharacterInputs();
            setupNavigation();
            loadStories();
        } catch (e) {
            console.error('Error loading user data:', e);
        }
    }
});

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const optionCards = document.querySelectorAll('.option-card');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.getAttribute('data-page');
            if (pageId) navigateTo(pageId);
            
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    optionCards.forEach(card => {
        card.addEventListener('click', function() {
            const pageId = this.getAttribute('data-page');
            if (pageId) navigateTo(pageId);
            
            navLinks.forEach(l => {
                l.classList.remove('active');
                if (l.getAttribute('data-page') === pageId) {
                    l.classList.add('active');
                }
            });
        });
    });
}

function navigateTo(pageId) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    const targetPage = document.getElementById(`${pageId}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    if (pageId === 'stories') {
        loadStories();
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// ==================== STORY GENERATION ====================

function updateCharacterInputs() {
    const countInput = document.getElementById('character-count');
    if (!countInput) return;
    
    const count = parseInt(countInput.value) || 3;
    const container = document.getElementById('character-inputs');
    if (!container) return;
    
    container.innerHTML = '';
    
    for (let i = 1; i <= count; i++) {
        const inputDiv = document.createElement('div');
        inputDiv.classList.add('form-group');
        inputDiv.innerHTML = `
            <label for="character-${i}">Character ${i} Name</label>
            <input type="text" id="character-${i}" placeholder="Enter character ${i} name">
        `;
        container.appendChild(inputDiv);
    }
}

function generateStory() {
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!currentUser) {
        alert('Please login to generate stories');
        window.location.href = 'login.html';
        return;
    }
    
    // Get form values with fallbacks
    const title = document.getElementById('title')?.value || 'Untitled Story';
    const theme = document.getElementById('theme')?.value || 'fantasy';
    const villain = document.getElementById('villain')?.value || 'The Shadow';
    const length = document.getElementById('length')?.value || 'medium';
    
    const characterCount = parseInt(document.getElementById('character-count')?.value) || 3;
    const characters = [];
    for (let i = 1; i <= characterCount; i++) {
        const characterInput = document.getElementById(`character-${i}`);
        const characterName = characterInput?.value || `Character ${i}`;
        characters.push(characterName);
    }
    
    const story = generateStoryContent(title, theme, characters, villain, length);
    
    const storyOutput = document.getElementById('story-output');
    const storyContainer = document.getElementById('story-output-container');
    const successMessage = document.getElementById('success-message');
    
    if (storyOutput) storyOutput.textContent = story;
    if (storyContainer) storyContainer.style.display = 'block';
    if (successMessage) successMessage.style.display = 'block';
    
    saveStory(title, theme, story, 'ai');
    
    if (storyContainer) {
        storyContainer.scrollIntoView({ behavior: 'smooth' });
    }
}

function generateStoryContent(title, theme, characters, villain, length) {
    const introductions = {
        fantasy: `In the mystical land of Eldoria, where magic flowed through the rivers and ancient forests whispered secrets, a great darkness was stirring. ${characters[0] || 'A young apprentice'} discovered they possessed a rare gift that could save the kingdom from ${villain}, the sorcerer who sought to plunge the world into eternal night.`,
        'sci-fi': `In the year 2257, humanity had spread across the galaxy, establishing colonies on distant worlds. Aboard the starship Odyssey, ${characters[0] || 'Captain Nova'} received a distress signal from the research facility on Titan. The message was fragmented, but one name came through clearly: ${villain}.`,
        mystery: `The old Winchester Manor had stood abandoned for decades, until the mysterious disappearance of its new owner, billionaire ${villain}. Renowned detective ${characters[0] || 'Arthur Wells'} was called to investigate, accompanied by ${characters[1] || 'journalist Sarah Mills'} and ${characters[2] || 'historian Professor Finch'}.`,
        romance: `In the charming town of Willow Creek, where destiny seemed to weave its magic through every encounter, ${characters[0] || 'Emma'} found herself unexpectedly drawn to ${characters[1] || 'James'}, despite the complications brought by ${villain}, whose interference threatened to keep them apart.`,
        adventure: `Deep in the heart of the Amazon rainforest, where ancient secrets lay hidden beneath dense canopies, ${characters[0] || 'explorer Alex Rivera'} embarked on a quest to find the lost city of Gold, unaware that ${villain} was hot on their trail, seeking to claim the treasure for themselves.`,
        horror: `The old Blackwell Asylum had been closed for years, its dark history buried along with its secrets. When ${characters[0] || 'a group of friends'} decided to explore the abandoned building, they unknowingly awakened ${villain}, an entity that had been trapped within its walls for decades.`,
        historical: `During the tumultuous times of the French Revolution, ${characters[0] || 'a young aristocrat'} found their world turned upside down. Forced to flee Paris, they encountered ${characters[1] || 'a revolutionary'} who showed them the harsh realities of life outside the palace walls. Meanwhile, ${villain} plotted to use the chaos for their own gain.`,
        comedy: `In the quirky town of Sunnyville, where the unusual was usual, ${characters[0] || 'a well-meaning but clumsy inventor'} created a device that was supposed to make life easier. Instead, it caused a series of hilarious mishaps that caught the attention of ${villain}, who saw an opportunity to turn the invention to their advantage.`,
        thriller: `When ${characters[0] || 'an investigative journalist'} received an anonymous tip about ${villain}'s illegal activities, they knew this could be the story of a lifetime. But as they dug deeper, they found themselves in a dangerous game of cat and mouse that threatened everything they held dear.`,
        drama: `In a small coastal town where everyone knew everyone else's business, ${characters[0] || 'a returning prodigal'} found that time hadn't healed all wounds. Old rivalries resurfaced when ${villain} returned to town, threatening to expose secrets that could tear families apart.`,
        'fairy-tale': `In a kingdom where animals spoke and magic was as common as sunlight, ${characters[0] || 'a humble peasant'} discovered they were the chosen one prophesied to defeat ${villain}, the wicked enchantress who had cursed the land with eternal winter.`,
        superhero: `In Metro City, where superheroes and villains were part of daily life, ${characters[0] || 'an ordinary citizen'} suddenly developed extraordinary abilities. But just as they were learning to control their powers, ${villain} emerged with a plan that threatened the entire city.`
    };
    
    let intro = introductions[theme] || `Once upon a time, in a world not so different from our own, there lived ${characters.join(', ')}, who faced a great challenge from ${villain}.`;
    
    let middle = '';
    let paragraphCount = length === 'short' ? 2 : (length === 'long' ? 6 : 3);
    
    for (let i = 0; i < paragraphCount; i++) {
        middle += `\n\nAs the story unfolds, ${characters[0] || 'the protagonist'} faces new challenges and grows as a character. They encounter ${villain} in various ways, each time learning more about themselves and their companions. The plot thickens with unexpected twists and turns that keep the reader engaged until the very end.`;
    }
    
    const conclusion = `\n\nIn the end, ${characters[0] || 'the hero'} managed to outsmart ${villain}, not through brute force but through clever strategy and the bonds they had formed with their companions. The world was safe once more, but our heroes were forever changed by their experiences. They returned home as different people, carrying with them the memories of their incredible journey.`;
    
    return intro + middle + conclusion;
}

function saveStory(title, theme, content, type) {
    try {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser'));
        const stories = JSON.parse(localStorage.getItem('stories')) || [];
        
        const newStory = {
            id: Date.now(),
            title,
            theme,
            content,
            type,
            author: currentUser ? currentUser.name : 'Anonymous',
            authorEmail: currentUser ? currentUser.email : 'anonymous',
            date: new Date().toLocaleString()
        };
        
        stories.push(newStory);
        localStorage.setItem('stories', JSON.stringify(stories));
    } catch (e) {
        console.error('Error saving story:', e);
    }
}

function saveWrittenStory() {
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!currentUser) {
        alert('Please login to save stories');
        window.location.href = 'login.html';
        return;
    }
    
    const title = document.getElementById('author-title')?.value || 'Untitled Story';
    const theme = document.getElementById('author-theme')?.value || 'fantasy';
    const content = document.getElementById('story-content')?.value;
    
    if (!content) {
        alert('Please write something before saving');
        return;
    }
    
    saveStory(title, theme, content, 'user');
    
    const writtenSaved = document.getElementById('written-saved');
    const writtenContainer = document.getElementById('written-saved-container');
    
    if (writtenSaved) {
        writtenSaved.textContent = `"${title}" has been saved successfully!`;
    }
    if (writtenContainer) {
        writtenContainer.style.display = 'block';
    }
    
    // Clear form
    const authorTitle = document.getElementById('author-title');
    const storyContent = document.getElementById('story-content');
    
    if (authorTitle) authorTitle.value = '';
    if (storyContent) storyContent.value = '';
    
    // Hide success message after 3 seconds
    setTimeout(() => {
        if (writtenContainer) writtenContainer.style.display = 'none';
    }, 3000);
}

// ==================== RATING & REVIEW SYSTEM ====================

function rateStory(storyId, rating) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser'));
    if (!currentUser) {
        alert('Please login to rate stories');
        window.location.href = 'login.html';
        return;
    }
    
    try {
        const ratings = JSON.parse(localStorage.getItem('storyRatings')) || {};
        if (!ratings[storyId]) {
            ratings[storyId] = { total: 0, count: 0, users: {} };
        }
        
        // Remove old rating if exists
        if (ratings[storyId].users[currentUser.email]) {
            const oldRating = ratings[storyId].users[currentUser.email];
            ratings[storyId].total -= oldRating;
            ratings[storyId].count -= 1;
        }
        
        // Add new rating
        ratings[storyId].total += rating;
        ratings[storyId].count += 1;
        ratings[storyId].users[currentUser.email] = rating;
        
        localStorage.setItem('storyRatings', JSON.stringify(ratings));
        loadStories();
    } catch (e) {
        console.error('Error rating story:', e);
    }
}

function addReview(storyId) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser'));
    if (!currentUser) {
        alert('Please login to add reviews');
        window.location.href = 'login.html';
        return;
    }
    
    const reviewInput = document.getElementById(`review-${storyId}`);
    if (!reviewInput) return;
    
    const reviewText = reviewInput.value.trim();
    if (!reviewText) return;
    
    try {
        const reviews = JSON.parse(localStorage.getItem('storyReviews')) || {};
        if (!reviews[storyId]) {
            reviews[storyId] = [];
        }
        
        reviews[storyId].push({
            user: currentUser.name,
            email: currentUser.email,
            text: reviewText,
            date: new Date().toLocaleString()
        });
        
        localStorage.setItem('storyReviews', JSON.stringify(reviews));
        reviewInput.value = '';
        loadStories();
    } catch (e) {
        console.error('Error adding review:', e);
    }
}

function getStoryRating(storyId) {
    try {
        const ratings = JSON.parse(localStorage.getItem('storyRatings')) || {};
        if (!ratings[storyId] || ratings[storyId].count === 0) {
            return { average: 0, count: 0 };
        }
        return {
            average: (ratings[storyId].total / ratings[storyId].count).toFixed(1),
            count: ratings[storyId].count
        };
    } catch (e) {
        return { average: 0, count: 0 };
    }
}

function getStoryReviews(storyId) {
    try {
        const reviews = JSON.parse(localStorage.getItem('storyReviews')) || {};
        return reviews[storyId] || [];
    } catch (e) {
        return [];
    }
}

function loadStories() {
    const container = document.getElementById('ai-stories-container');
    if (!container) return;
    
    try {
        const stories = JSON.parse(localStorage.getItem('stories')) || [];
        
        container.innerHTML = '';
        
        if (stories.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #666; padding: 40px;">No stories yet. Generate your first story now!</p>';
            return;
        }
        
        stories.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(story => {
            const rating = getStoryRating(story.id);
            const reviews = getStoryReviews(story.id);
            
            const storyCard = document.createElement('div');
            storyCard.classList.add('story-card');
            
            let ratingStars = '';
            for (let i = 1; i <= 5; i++) {
                const starClass = i <= Math.round(parseFloat(rating.average)) ? 'fas' : 'far';
                ratingStars += `<i class="${starClass} fa-star" onclick="rateStory(${story.id}, ${i})"></i>`;
            }
            
            let reviewsHtml = '';
            if (reviews.length > 0) {
                reviews.slice(-3).forEach(review => {
                    reviewsHtml += `
                        <div class="review-item">
                            <div class="review-author">${review.user || 'Anonymous'}</div>
                            <div class="review-text">${review.text || ''}</div>
                            <div class="review-date">${review.date || ''}</div>
                        </div>
                    `;
                });
            } else {
                reviewsHtml = '<p style="color: #999;">No reviews yet</p>';
            }
            
            storyCard.innerHTML = `
                <h3>${story.title || 'Untitled'}</h3>
                <p>${(story.content || '').substring(0, 150)}...</p>
                <div class="story-meta">
                    <span class="tag">${story.theme || 'general'}</span>
                    <span>By ${story.author || 'Anonymous'}</span>
                    <span>${story.date || ''}</span>
                    <div class="rating">
                        ${ratingStars}
                        <span class="rating-value">(${rating.count} ratings)</span>
                    </div>
                </div>
                <div class="review-section">
                    <div class="review-input">
                        <input type="text" id="review-${story.id}" placeholder="Add a review...">
                        <button onclick="addReview(${story.id})">Post</button>
                    </div>
                    <div class="reviews-list">
                        ${reviewsHtml}
                    </div>
                </div>
            `;
            container.appendChild(storyCard);
        });
    } catch (e) {
        console.error('Error loading stories:', e);
        container.innerHTML = '<p style="text-align: center; color: #666; padding: 40px;">Error loading stories.</p>';
    }
}

// ==================== HELPER FUNCTIONS ====================

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser'));
    } catch (e) {
        return null;
    }
}

function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function formatDate(dateString) {
    try {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    } catch (e) {
        return dateString;
    }
}