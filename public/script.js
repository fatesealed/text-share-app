document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const createSection = document.getElementById('create-section');
  const accessSection = document.getElementById('access-section');
  const documentSection = document.getElementById('document-section');
  const createForm = document.getElementById('create-form');
  const accessForm = document.getElementById('access-form');
  const documentForm = document.getElementById('document-form');
  const documentTextarea = document.getElementById('document-textarea');
  const shareLinkInput = document.getElementById('share-link');
  const copyLinkBtn = document.getElementById('copy-link');
  const backBtn = document.getElementById('back-btn');
  const saveBtn = document.getElementById('save-btn');
  const permDisplay = document.getElementById('perm-display');
  const resultDiv = document.getElementById('result');

  // Current document state
  let currentDocId = null;
  let currentPermission = null;

  // Switch between views
  function showView(viewId) {
    createSection.classList.add('hidden');
    accessSection.classList.add('hidden');
    documentSection.classList.add('hidden');

    document.getElementById(viewId).classList.remove('hidden');
  }

  // Create document
  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const content = document.getElementById('document-content').value;
    const password = document.getElementById('create-password').value;
    const permission = document.getElementById('permission').value;

    try {
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content, password, permission })
      });

      const data = await response.json();

      if (response.ok) {
        // Show the share link
        const shareLink = `${window.location.origin}/#${data.docId}`;
        shareLinkInput.value = shareLink;

        // Show result section
        resultDiv.classList.remove('hidden');

        // Scroll to result
        resultDiv.scrollIntoView({ behavior: 'smooth' });
      } else {
        alert(data.error || 'Failed to create document');
      }
    } catch (error) {
      console.error('Error creating document:', error);
      alert('An error occurred while creating the document');
    }
  });

  // Copy share link
  copyLinkBtn.addEventListener('click', () => {
    shareLinkInput.select();
    document.execCommand('copy');

    // Visual feedback
    const originalText = copyLinkBtn.textContent;
    copyLinkBtn.textContent = 'Copied!';
    setTimeout(() => {
      copyLinkBtn.textContent = originalText;
    }, 2000);
  });

  // Access document
  accessForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const docId = document.getElementById('document-id').value.trim();
    const password = document.getElementById('access-password').value;

    if (!docId || !password) {
      alert('Please enter both document ID and password');
      return;
    }

    try {
      const response = await fetch(`/api/documents/${docId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ password })
      });

      const data = await response.json();

      if (response.ok) {
        // Load document content and set permission
        documentTextarea.value = data.content;
        currentDocId = docId;
        currentPermission = data.permission;

        // Update UI based on permission
        permDisplay.textContent = data.permission;
        permDisplay.className = data.permission === 'view' ? 'view-permission' : 'edit-permission';

        if (data.permission === 'edit') {
          documentTextarea.disabled = false;
          saveBtn.classList.remove('hidden');
        } else {
          documentTextarea.disabled = true;
          saveBtn.classList.add('hidden');
        }

        // Show document view
        showView('document-section');

        // Clear access form
        accessForm.reset();
      } else {
        alert(data.error || 'Failed to access document');
      }
    } catch (error) {
      console.error('Error accessing document:', error);
      alert('An error occurred while accessing the document');
    }
  });

  // Save document changes
  documentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (currentPermission !== 'edit') {
      alert('You do not have permission to edit this document');
      return;
    }

    const newPassword = prompt('Enter document password to save changes:');
    if (!newPassword) return;

    try {
      const response = await fetch(`/api/documents/${currentDocId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          password: newPassword,
          content: documentTextarea.value
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert('Document saved successfully!');
      } else {
        alert(data.error || 'Failed to save document');
      }
    } catch (error) {
      console.error('Error saving document:', error);
      alert('An error occurred while saving the document');
    }
  });

  // Back button
  backBtn.addEventListener('click', () => {
    // Reset current document state
    currentDocId = null;
    currentPermission = null;

    // Clear document textarea
    documentTextarea.value = '';

    // Show create section
    showView('create-section');
  });

  // Check for document ID in URL fragment
  window.addEventListener('hashchange', handleUrlHash);

  function handleUrlHash() {
    const hash = window.location.hash.substring(1); // Remove '#'
    if (hash) {
      document.getElementById('document-id').value = hash;
      showView('access-section');
    }
  }

  // Handle initial load
  handleUrlHash();

  // Add placeholder for document ID field to indicate it will be filled from URL
  document.getElementById('document-id').placeholder = 'Document ID (or use URL fragment #id)';
});