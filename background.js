chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'fillForm',
    title: 'Fill Form with Dummy Data',
    contexts: ['all']
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'fillForm') {
    chrome.tabs.sendMessage(tab.id, { action: 'fillForm' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Error:', chrome.runtime.lastError.message);
      }
    });
  }
});
