// script.js
// ----- Reviews storage & rendering (used on reviews.html) -----
let reviews = [];

function loadReviews() {
  const stored = localStorage.getItem('sunriseReviews');
  if (stored) {
    reviews = JSON.parse(stored);
  } else {
    // sample reviews
    reviews = [
      { id: 1, name: "Mia Chen", rating: 5, comment: "Best cold coffee in town! The vibe is so fresh." },
      { id: 2, name: "Oliver Kim", rating: 4, comment: "Lovely pastries and friendly staff. Will be back." },
      { id: 3, name: "Sofia R.", rating: 5, comment: "Iced latte with oat milk = perfection." }
    ];
    saveReviews();
  }
  renderReviews();
}

function saveReviews() {
  localStorage.setItem('sunriseReviews', JSON.stringify(reviews));
}

function renderReviews() {
  const container = document.getElementById('reviewsContainer');
  if (!container) return;
  if (reviews.length === 0) {
    container.innerHTML = '<p class="empty">✨ No reviews yet. Be the first to rate! ✨</p>';
  } else {
    container.innerHTML = reviews.map(rev => `
      <div class="review-item" data-id="${rev.id}">
        <div>
          <strong>${escapeHtml(rev.name)}</strong>
          <div class="review-stars">${getStarsHtml(rev.rating)}</div>
          <p>${escapeHtml(rev.comment)}</p>
          <small>${rev.date || 'just now'}</small>
        </div>
        <button class="delete-review" onclick="deleteReview(${rev.id})"><i class="fas fa-trash-alt"></i></button>
      </div>
    `).join('');
  }
  updateAverage();
}

function getStarsHtml(rating) {
  let stars = '';
  for (let i=1; i<=5; i++) {
    stars += i <= rating ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
  }
  return stars;
}

function updateAverage() {
  const avgSpan = document.getElementById('avgRating');
  const totalSpan = document.getElementById('totalReviews');
  if (!avgSpan) return;
  if (reviews.length === 0) {
    avgSpan.innerText = '0.0';
    totalSpan.innerText = '0 reviews';
    return;
  }
  let sum = reviews.reduce((a,b) => a + b.rating, 0);
  let avg = (sum / reviews.length).toFixed(1);
  avgSpan.innerText = avg;
  totalSpan.innerText = `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`;
}

window.deleteReview = function(id) {
  reviews = reviews.filter(r => r.id !== id);
  saveReviews();
  renderReviews();
};

function addReview(name, rating, comment) {
  if (!name || rating === 0 || !comment) return false;
  const newReview = {
    id: Date.now(),
    name: name.trim(),
    rating: rating,
    comment: comment.trim(),
    date: new Date().toLocaleDateString()
  };
  reviews.unshift(newReview);
  saveReviews();
  renderReviews();
  return true;
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// star selector widget (for reviews page)
function initStarSelector() {
  const stars = document.querySelectorAll('.star-rating i');
  let selectedRating = 0;
  function setActive(value) {
    stars.forEach((star, idx) => {
      if (idx < value) {
        star.classList.add('selected');
        star.classList.remove('far');
        star.classList.add('fas');
      } else {
        star.classList.remove('selected');
        star.classList.remove('fas');
        star.classList.add('far');
      }
    });
    selectedRating = value;
    document.getElementById('selectedRating').value = value;
  }
  stars.forEach(star => {
    star.addEventListener('click', () => {
      const val = parseInt(star.getAttribute('data-val'));
      setActive(val);
    });
    star.addEventListener('mouseenter', () => {
      const val = parseInt(star.getAttribute('data-val'));
      stars.forEach((s, idx) => {
        if (idx < val) {
          s.classList.add('fas');
          s.classList.remove('far');
        } else {
          s.classList.remove('fas');
          s.classList.add('far');
        }
      });
    });
  });
  document.querySelector('.star-rating')?.addEventListener('mouseleave', () => {
    setActive(selectedRating);
  });
  setActive(0);
}

// handle review form submit
function setupReviewForm() {
  const form = document.getElementById('reviewFormElement');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reviewName').value.trim();
    const comment = document.getElementById('reviewComment').value.trim();
    const rating = parseInt(document.getElementById('selectedRating').value);
    if (!name) return alert('Please enter your name');
    if (rating === 0) return alert('Select a star rating!');
    if (!comment) return alert('Write a short review');
    if (addReview(name, rating, comment)) {
      form.reset();
      initStarSelector(); // reset stars
    } else {
      alert('Something went wrong');
    }
  });
}

// highlight active nav link
function setActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// run on pages that need reviews
document.addEventListener('DOMContentLoaded', () => {
  setActiveNav();
  if (document.getElementById('reviewsContainer')) {
    loadReviews();
    initStarSelector();
    setupReviewForm();
  }
});