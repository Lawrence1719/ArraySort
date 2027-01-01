// DOM elements
const elementInput = document.getElementById('elementInput');
const addButton = document.getElementById('addButton');
const errorAlert = document.getElementById('errorAlert');
const errorMessage = document.getElementById('errorMessage');
const elementsContainer = document.getElementById('elementsContainer');
const clearAllContainer = document.getElementById('clearAllContainer');
const clearAllButton = document.getElementById('clearAllButton');
const sortButton = document.getElementById('sortButton');
const sortResults = document.getElementById('sortResults');
const placeholder = document.getElementById('placeholder');
const sortedElementsContainer = document.getElementById('sortedElementsContainer');
const ascendingRadio = document.getElementById('ascending');
const descendingRadio = document.getElementById('descending');

// Set current date
const date = new Date();
const formattedDate = date.toLocaleDateString('en-US', { 
  month: 'long', 
  day: 'numeric', 
  year: 'numeric' 
});
document.getElementById('current-date').textContent = formattedDate;

// State
let elements = [];
let sortedElements = [];

// Event listeners
addButton.addEventListener('click', handleAddElement);
elementInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    handleAddElement();
  }
});
clearAllButton.addEventListener('click', clearAllElements);
sortButton.addEventListener('click', sortElements);
ascendingRadio.addEventListener('change', clearSortedResults);
descendingRadio.addEventListener('change', clearSortedResults);

// Functions
function handleAddElement() {
  const inputValue = elementInput.value.trim();
  
  if (!inputValue) {
    showError('Please enter a value');
    return;
  }

  const newElements = inputValue
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

  if (newElements.length === 0) {
    showError('Please enter valid values');
    return;
  }

  elements = [...elements, ...newElements];
  elementInput.value = '';
  hideError();
  refreshElements();
}

function showError(message) {
  errorMessage.textContent = message;
  errorAlert.style.display = 'flex';
}

function hideError() {
  errorAlert.style.display = 'none';
}

function updateClearAllButton() {
  if (elements.length > 0) {
    clearAllContainer.style.display = 'flex';
  } else {
    clearAllContainer.style.display = 'none';
  }
}

function clearAllElements() {
  elements = [];
  refreshElements();
  elementInput.focus();
}

function refreshElements() {
  renderElements();
  updateClearAllButton();
  clearSortedResults();
}

function clearSortedResults() {
  sortedElements = [];
  renderSortedElements();
}

function renderElements() {
  elementsContainer.innerHTML = '';
  
  elements.forEach((element, index) => {
    const elementDiv = document.createElement('div');
    elementDiv.className = 'element';
    
    const textSpan = document.createElement('span');
    textSpan.textContent = element;
    
    const removeButton = document.createElement('button');
    removeButton.className = 'remove-btn';
    removeButton.textContent = '×';
    removeButton.setAttribute('aria-label', `Remove ${element}`);
    removeButton.addEventListener('click', () => handleRemoveElement(index));
    
    elementDiv.appendChild(textSpan);
    elementDiv.appendChild(removeButton);
    elementsContainer.appendChild(elementDiv);
  });
}

function handleRemoveElement(index) {
  elements.splice(index, 1);
  refreshElements();
  const buttons = elementsContainer.querySelectorAll('.remove-btn');
  (buttons[index] || buttons[index - 1] || elementInput).focus();
}

function sortElements() {
  if (elements.length === 0) {
    showError('Please add elements to sort');
    return;
  }

  hideError();

  const direction = ascendingRadio.checked ? 1 : -1;
  const textOrder = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

  // Keep numbers and text in separate groups. Comparing a numeric string
  // as text only some of the time can make the ordering cyclic.
  sortedElements = [...elements].sort((a, b) => {
    const numberA = Number(a);
    const numberB = Number(b);
    const numericA = Number.isFinite(numberA);
    const numericB = Number.isFinite(numberB);

    if (numericA !== numericB) return numericA ? -direction : direction;
    return direction * (numericA ? numberA - numberB : textOrder.compare(a, b));
  });
  renderSortedElements();

  // Trigger animation
  sortResults.classList.add('animating');
  setTimeout(() => sortResults.classList.remove('animating'), 500);
}

function renderSortedElements() {
  sortedElementsContainer.replaceChildren();
  if (sortedElements.length === 0) {
    placeholder.style.display = 'block';
    sortedElementsContainer.style.display = 'none';
    return;
  }

  placeholder.style.display = 'none';
  sortedElementsContainer.style.display = 'flex';
  
  sortedElements.forEach((element) => {
    const elementDiv = document.createElement('div');
    elementDiv.className = 'sorted-element';
    elementDiv.textContent = element;
    sortedElementsContainer.appendChild(elementDiv);
  });
}