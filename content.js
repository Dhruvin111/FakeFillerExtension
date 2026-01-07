const dummyData = {
  firstNames: ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emma', 'James', 'Olivia', 'Robert', 'Sophia'],
  lastNames: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'],
  companies: ['Tech Corp', 'Global Industries', 'Innovation Labs', 'Digital Solutions', 'Future Systems', 'Alpha Technologies'],
  streets: ['Main St', 'Oak Ave', 'Park Blvd', 'Washington St', 'Elm Street', 'Maple Drive', 'Cedar Lane'],
  cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego'],
  states: ['CA', 'NY', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'],
  domains: ['example.com', 'test.com', 'demo.com', 'sample.com', 'placeholder.com']
};

/**
 * Get random element from array
 */
function random(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generate random number between min and max (inclusive)
 */
function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate random email address
 */
function generateEmail() {
  const first = random(dummyData.firstNames).toLowerCase();
  const last = random(dummyData.lastNames).toLowerCase();
  const domain = random(dummyData.domains);
  return `${first}.${last}@${domain}`;
}

/**
 * Generate random phone number
 */
function generatePhone() {
  return `(${randomNumber(200, 999)}) ${randomNumber(200, 999)}-${randomNumber(1000, 9999)}`;
}

/**
 * Generate random ZIP code
 */
function generateZip() {
  return String(randomNumber(10000, 99999));
}

/**
 * Generate random URL
 */
function generateUrl() {
  return `https://www.${random(dummyData.domains)}`;
}

/**
 * Generate random date
 */
function generateDate() {
  const year = randomNumber(1970, 2005);
  const month = String(randomNumber(1, 12)).padStart(2, '0');
  const day = String(randomNumber(1, 28)).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Load PDF file from extension folder
 */
async function loadPDFFile() {
  try {
    const pdfUrl = chrome.runtime.getURL('sample.pdf');
    const response = await fetch(pdfUrl);
    const blob = await response.blob();
    const file = new File([blob], 'sample.pdf', { 
      type: 'application/pdf',
      lastModified: Date.now()
    });
    return file;
  } catch (error) {
    console.error('Error loading PDF file:', error);
    return null;
  }
}

/**
 * Get appropriate dummy value for a form field
 */
function getFieldValue(field) {
  const type = field.type?.toLowerCase();
  const name = (field.name || '').toLowerCase();
  const id = (field.id || '').toLowerCase();
  const placeholder = (field.placeholder || '').toLowerCase();
  const combined = `${name} ${id} ${placeholder}`;

  // Email
  if (type === 'email' || combined.includes('email') || combined.includes('e-mail')) {
    return generateEmail();
  }

  // Phone
  if (type === 'tel' || combined.includes('phone') || combined.includes('tel') || combined.includes('mobile')) {
    return generatePhone();
  }

  // URL
  if (type === 'url' || combined.includes('website') || combined.includes('url')) {
    return generateUrl();
  }

  // Date
  if (type === 'date' || combined.includes('date') || combined.includes('birth') || combined.includes('dob')) {
    return generateDate();
  }

  // Number
  if (type === 'number') {
    if (combined.includes('age')) return randomNumber(18, 80);
    if (combined.includes('zip') || combined.includes('postal')) return generateZip();
    if (combined.includes('year')) return randomNumber(1950, 2024);
    return randomNumber(1, 100);
  }

  // Name fields
  if (combined.includes('first') && combined.includes('name')) {
    return random(dummyData.firstNames);
  }
  if (combined.includes('last') && combined.includes('name')) {
    return random(dummyData.lastNames);
  }
  if (combined.includes('name') && !combined.includes('user')) {
    return `${random(dummyData.firstNames)} ${random(dummyData.lastNames)}`;
  }

  // Address fields
  if (combined.includes('street') || combined.includes('address1') || (combined.includes('address') && !combined.includes('email'))) {
    return `${randomNumber(100, 9999)} ${random(dummyData.streets)}`;
  }
  if (combined.includes('address2') || combined.includes('apt') || combined.includes('suite')) {
    return Math.random() > 0.5 ? `Apt ${randomNumber(1, 999)}` : '';
  }
  if (combined.includes('city')) {
    return random(dummyData.cities);
  }
  if (combined.includes('state') || combined.includes('province')) {
    return random(dummyData.states);
  }
  if (combined.includes('zip') || combined.includes('postal')) {
    return generateZip();
  }
  if (combined.includes('country')) {
    return 'United States';
  }

  // Company
  if (combined.includes('company') || combined.includes('organization')) {
    return random(dummyData.companies);
  }

  // Username
  if (combined.includes('user')) {
    return random(dummyData.firstNames).toLowerCase() + randomNumber(100, 999);
  }

  // Password
  if (type === 'password') {
    return 'DummyPass123!';
  }

  // Default text
  if (type === 'text' || !type) {
    return 'Sample Text';
  }

  return 'Dummy Data';
}

/**
 * Trigger change events on a field
 */
function triggerEvents(element) {
  // For file inputs, we need to trigger events in a specific order
  element.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
  element.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
  
  // Also trigger focus and blur for better compatibility
  element.dispatchEvent(new Event('focus', { bubbles: true }));
  element.dispatchEvent(new Event('blur', { bubbles: true }));
  
  // Trigger click event for file inputs specifically
  if (element.type === 'file') {
    element.dispatchEvent(new Event('click', { bubbles: true }));
  }
}

/**
 * Fill text inputs
 */
function fillTextInputs() {
  let count = 0;
  const inputs = document.querySelectorAll(
    'input[type="text"], input[type="email"], input[type="tel"], input[type="url"], ' +
    'input[type="number"], input[type="date"], input[type="password"], input[type="search"], ' +
    'input:not([type])'
  );
  
  inputs.forEach(input => {
    if (!input.disabled && !input.readOnly) {
      input.value = getFieldValue(input);
      triggerEvents(input);
      count++;
    }
  });
  
  return count;
}

/**
 * Fill textareas
 */
function fillTextareas() {
  let count = 0;
  const textareas = document.querySelectorAll('textarea');
  
  textareas.forEach(textarea => {
    if (!textarea.disabled && !textarea.readOnly) {
      textarea.value = 'This is dummy text content for the textarea field. It can be as long as needed for testing purposes. Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
      triggerEvents(textarea);
      count++;
    }
  });
  
  return count;
}

/**
 * Fill select dropdowns
 */
function fillSelects() {
  let count = 0;
  const selects = document.querySelectorAll('select');
  
  selects.forEach(select => {
    if (!select.disabled && select.options.length > 1) {
      // Skip the first option if it's a placeholder
      const startIndex = select.options[0].value === '' ? 1 : 0;
      if (select.options.length > startIndex) {
        const randomIndex = randomNumber(startIndex, select.options.length - 1);
        select.selectedIndex = randomIndex;
        triggerEvents(select);
        count++;
      }
    }
  });
  
  return count;
}

/**
 * Fill checkboxes
 */
function fillCheckboxes() {
  let count = 0;
  const checkboxes = document.querySelectorAll('input[type="checkbox"]');
  
  checkboxes.forEach(checkbox => {
    if (!checkbox.disabled) {
      checkbox.checked = Math.random() > 0.5;
      triggerEvents(checkbox);
      count++;
    }
  });
  
  return count;
}

/**
 * Fill radio buttons
 */
function fillRadioButtons() {
  let count = 0;
  const radioGroups = {};
  const radios = document.querySelectorAll('input[type="radio"]');
  
  // Group radios by name
  radios.forEach(radio => {
    const name = radio.name || 'default_group';
    if (!radioGroups[name]) radioGroups[name] = [];
    radioGroups[name].push(radio);
  });
  
  // Select one radio per group
  Object.values(radioGroups).forEach(group => {
    const enabledRadios = group.filter(r => !r.disabled);
    if (enabledRadios.length > 0) {
      const randomRadio = random(enabledRadios);
      randomRadio.checked = true;
      triggerEvents(randomRadio);
      count++;
    }
  });
  
  return count;
}

/**
 * Fill file inputs with sample PDF from extension folder
 */
async function fillFileInputs() {
  let count = 0;
  const fileInputs = document.querySelectorAll('input[type="file"]');
  
  if (fileInputs.length === 0) {
    return count;
  }
  
  // Load the PDF file once
  const pdfFile = await loadPDFFile();
  
  if (!pdfFile) {
    console.error('Failed to load sample.pdf from extension folder');
    return count;
  }
  
  fileInputs.forEach(fileInput => {
    if (!fileInput.disabled) {
      try {
        // Create a new DataTransfer object and keep it in closure
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(pdfFile);
        
        // CRITICAL: Set files BEFORE defining properties
        // Use the native setter to actually set the files
        const nativeFilesSetter = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'files'
        )?.set;
        
        if (nativeFilesSetter) {
          nativeFilesSetter.call(fileInput, dataTransfer.files);
        } else {
          fileInput.files = dataTransfer.files;
        }
        
        // Store persistent references
        fileInput._dataTransfer = dataTransfer;
        fileInput._pdfFile = pdfFile;
        
        // Now override to prevent clearing
        const nativeFilesGetter = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'files'
        )?.get;
        
        Object.defineProperty(fileInput, 'files', {
          get: function() {
            // First try to get from native, if it's empty return our stored one
            const nativeFiles = nativeFilesGetter?.call(this);
            if (nativeFiles && nativeFiles.length > 0) {
              return nativeFiles;
            }
            return this._dataTransfer.files;
          },
          set: function(value) {
            // Allow setting but keep our backup
            if (nativeFilesSetter) {
              nativeFilesSetter.call(this, value);
            }
            // If someone tries to clear it, restore our file
            if (!value || value.length === 0) {
              setTimeout(() => {
                if (nativeFilesSetter && this._dataTransfer) {
                  nativeFilesSetter.call(this, this._dataTransfer.files);
                }
              }, 0);
            }
          },
          configurable: true,
          enumerable: true
        });
        
        console.log('File attached to input:', fileInput.files[0]);
        console.log('Files length:', fileInput.files.length);
        
        // Trigger events for React Hook Form
        const inputEvent = new Event('input', { bubbles: true, cancelable: true });
        const changeEvent = new Event('change', { bubbles: true, cancelable: true });
        
        fileInput.dispatchEvent(inputEvent);
        fileInput.dispatchEvent(changeEvent);
        
        // Try to trigger React's synthetic event system
        const reactPropsKey = Object.keys(fileInput).find(key => 
          key.startsWith('__reactProps') || 
          key.startsWith('__reactEventHandlers') ||
          key.startsWith('__reactFiber')
        );
        
        if (reactPropsKey) {
          const reactProps = fileInput[reactPropsKey];
          if (reactProps?.onChange) {
            reactProps.onChange({
              target: fileInput,
              currentTarget: fileInput,
              type: 'change',
              bubbles: true
            });
          }
        }
        
        // Additional events
        fileInput.dispatchEvent(new Event('focus', { bubbles: true }));
        fileInput.dispatchEvent(new Event('blur', { bubbles: true }));
        
        // Custom event for debugging
        const customEvent = new CustomEvent('fileAttached', { 
          detail: { file: pdfFile },
          bubbles: true 
        });
        fileInput.dispatchEvent(customEvent);
        
        // Add visual indicator
        const indicator = document.createElement('span');
        indicator.className = 'extension-file-indicator';
        indicator.textContent = ` ✓ ${pdfFile.name} attached`;
        indicator.style.cssText = `
          color: #4CAF50;
          font-size: 13px;
          margin-left: 10px;
          font-weight: 600;
        `;
        
        // Remove any existing indicator
        const existingIndicator = fileInput.parentElement?.querySelector('.extension-file-indicator');
        if (existingIndicator) {
          existingIndicator.remove();
        }
        
        // Insert after the file input
        if (fileInput.parentNode) {
          fileInput.parentNode.insertBefore(indicator, fileInput.nextSibling);
        }
        
        count++;
      } catch (error) {
        console.error('Error filling file input:', error);
      }
    }
  });
  
  return count;
}
/**
 * Show notification to user
 */
function showNotification(message) {
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4CAF50;
    color: white;
    padding: 15px 25px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    z-index: 999999;
    font-family: Arial, sans-serif;
    font-size: 14px;
    font-weight: 600;
    animation: slideIn 0.3s ease-out;
  `;
  
  // Add animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;
  document.head.appendChild(style);
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.transition = 'opacity 0.3s ease-out';
    notification.style.opacity = '0';
    setTimeout(() => {
      notification.remove();
      style.remove();
    }, 300);
  }, 3000);
}

/**
 * Main function to fill the entire form
 */
async function fillForm() {
  let totalFilled = 0;
  
  totalFilled += fillTextInputs();
  totalFilled += fillTextareas();
  totalFilled += fillSelects();
  totalFilled += fillCheckboxes();
  totalFilled += fillRadioButtons();
  totalFilled += await fillFileInputs(); // Now async
  
  showNotification(`✓ Filled ${totalFilled} form field${totalFilled !== 1 ? 's' : ''}`);

}

// Listen for messages from popup or context menu
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fillForm') {
    fillForm();
    sendResponse({ success: true });
  }
});

