// Storage Key
const STORAGE_KEY = 'simple_book_list_app_data';

// DOM Elements
const bookForm = document.getElementById('book-form');
const bookIdInput = document.getElementById('book-id');
const bookTitleInput = document.getElementById('book-title');
const bookAuthorInput = document.getElementById('book-author');
const bookStatusSelect = document.getElementById('book-status');
const formHeading = document.getElementById('form-heading');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const searchInput = document.getElementById('search-input');
const bookList = document.getElementById('book-list');
const totalBooksCount = document.getElementById('total-books-count');
const emptyState = document.getElementById('empty-state');
const emptyMessage = emptyState.querySelector('.empty-message');
const emptySubtext = emptyState.querySelector('.empty-subtext');

// Application State
let books = loadBooksFromStorage();

// Load books from localStorage
function loadBooksFromStorage() {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY);
    return rawData ? JSON.parse(rawData) : [];
  } catch (err) {
    console.error('Could not load books from localStorage:', err);
    return [];
  }
}

// Save books to localStorage
function saveBooksToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  } catch (err) {
    console.error('Could not save books to localStorage:', err);
  }
}

// Update the total books badge counter at the top
function updateTotalCount() {
  totalBooksCount.textContent = books.length;
}

// Escape text to prevent XSS
function escapeHTML(str) {
  const p = document.createElement('p');
  p.textContent = str;
  return p.innerHTML;
}

// Render the book list based on search term
function renderBooks() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  
  // Filter books matching search in title or author
  const filteredBooks = books.filter(book => {
    const titleMatch = book.title.toLowerCase().includes(searchTerm);
    const authorMatch = book.author.toLowerCase().includes(searchTerm);
    return titleMatch || authorMatch;
  });

  // Always keep the total count updated at the top
  updateTotalCount();

  // Clear current list
  bookList.innerHTML = '';

  // Handle empty states
  if (books.length === 0) {
    emptyMessage.textContent = 'No books in your list yet.';
    emptySubtext.textContent = 'Add your first book using the form above!';
    emptyState.classList.remove('hidden');
    return;
  }

  if (filteredBooks.length === 0) {
    emptyMessage.textContent = 'No matching books found.';
    emptySubtext.textContent = `No books match "${searchInput.value.trim()}".`;
    emptyState.classList.remove('hidden');
    return;
  }

  // Hide empty state if there are books to display
  emptyState.classList.add('hidden');

  // Render book items
  filteredBooks.forEach(book => {
    const li = document.createElement('li');
    li.className = 'book-item';
    li.setAttribute('data-id', book.id);

    const isRead = book.status === 'Read';
    const statusClass = isRead ? 'status-read' : 'status-unread';

    li.innerHTML = `
      <div class="book-info">
        <h3 class="book-title">${escapeHTML(book.title)}</h3>
        <p class="book-author">by ${escapeHTML(book.author)}</p>
        <span 
          class="status-badge ${statusClass}" 
          title="Click to toggle Read / Not Read"
          onclick="toggleBookStatus('${book.id}')"
        >
          ${isRead ? '✓ Read' : '○ Not Read'}
        </span>
      </div>
      <div class="book-actions">
        <button type="button" class="btn btn-edit" onclick="startEditBook('${book.id}')">Edit</button>
        <button type="button" class="btn btn-delete" onclick="deleteBook('${book.id}')">Delete</button>
      </div>
    `;

    bookList.appendChild(li);
  });
}

// Add or edit a book on form submission
bookForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = bookTitleInput.value.trim();
  const author = bookAuthorInput.value.trim();
  const status = bookStatusSelect.value;
  const editId = bookIdInput.value;

  if (!title || !author) {
    alert('Please provide both title and author.');
    return;
  }

  if (editId) {
    // Edit existing book
    const bookIndex = books.findIndex(b => b.id === editId);
    if (bookIndex !== -1) {
      books[bookIndex] = {
        ...books[bookIndex],
        title,
        author,
        status
      };
      saveBooksToStorage();
    }
    resetForm();
  } else {
    // Add new book
    const newBook = {
      id: Date.now().toString(),
      title,
      author,
      status
    };
    books.unshift(newBook); // Add newest to the top
    saveBooksToStorage();
    bookForm.reset();
    bookStatusSelect.value = 'Not Read';
  }

  renderBooks();
});

// Start editing a book
function startEditBook(id) {
  const book = books.find(b => b.id === id);
  if (!book) return;

  bookIdInput.value = book.id;
  bookTitleInput.value = book.title;
  bookAuthorInput.value = book.author;
  bookStatusSelect.value = book.status;

  formHeading.textContent = 'Edit Book';
  submitBtn.textContent = 'Save Changes';
  cancelEditBtn.classList.remove('hidden');

  // Smooth scroll to form on mobile and focus title
  bookTitleInput.focus();
  bookForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Reset form to "Add" mode
function resetForm() {
  bookForm.reset();
  bookIdInput.value = '';
  bookStatusSelect.value = 'Not Read';
  formHeading.textContent = 'Add a New Book';
  submitBtn.textContent = 'Add Book';
  cancelEditBtn.classList.add('hidden');
}

// Cancel edit button click
cancelEditBtn.addEventListener('click', () => {
  resetForm();
});

// Delete book with confirmation
function deleteBook(id) {
  const book = books.find(b => b.id === id);
  if (!book) return;

  const confirmed = window.confirm(`Are you sure you want to delete "${book.title}"?`);
  if (!confirmed) return;

  // If deleting the book currently loaded in edit form, reset the form
  if (bookIdInput.value === id) {
    resetForm();
  }

  books = books.filter(b => b.id !== id);
  saveBooksToStorage();
  renderBooks();
}

// Toggle status directly by clicking the status badge
function toggleBookStatus(id) {
  const book = books.find(b => b.id === id);
  if (!book) return;

  book.status = book.status === 'Read' ? 'Not Read' : 'Read';
  
  // If the book currently in the edit form had its status toggled, update form too
  if (bookIdInput.value === id) {
    bookStatusSelect.value = book.status;
  }

  saveBooksToStorage();
  renderBooks();
}

// Search input event
searchInput.addEventListener('input', () => {
  renderBooks();
});

// Initial render
renderBooks();
