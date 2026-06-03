class CustomSelect {
    constructor(originalSelect) {
        this.originalSelect = originalSelect;
        this.originalSelect.style.display = 'none';
        
        // Check if already initialized
        if (this.originalSelect.nextElementSibling && this.originalSelect.nextElementSibling.classList.contains('custom-select-container')) {
            this.container = this.originalSelect.nextElementSibling;
            this.container.innerHTML = '';
        } else {
            this.container = document.createElement('div');
            this.container.className = 'custom-select-container';
            this.originalSelect.parentNode.insertBefore(this.container, this.originalSelect.nextSibling);
        }
        
        this.render();
    }

    render() {
        // Trigger
        this.trigger = document.createElement('div');
        this.trigger.className = 'custom-select-trigger form-control';
        
        const selectedOption = this.originalSelect.options[this.originalSelect.selectedIndex];
        this.trigger.innerHTML = `<span class="truncate block flex-1 text-left mr-2">${selectedOption ? selectedOption.text : 'Pilih...'}</span><i class="fa-solid fa-chevron-down shrink-0"></i>`;
        
        // Options container
        this.optionsList = document.createElement('div');
        this.optionsList.className = 'custom-select-options';
        
        Array.from(this.originalSelect.children).forEach(child => {
            // Skip hidden elements (like hidden optgroups)
            if (child.style.display === 'none') return;
            
            if (child.tagName === 'OPTGROUP') {
                const groupLabel = document.createElement('div');
                groupLabel.className = 'custom-select-optgroup-label';
                groupLabel.textContent = child.label;
                this.optionsList.appendChild(groupLabel);
                
                Array.from(child.children).forEach(option => {
                    this.optionsList.appendChild(this.createOptionElement(option, true));
                });
            } else if (child.tagName === 'OPTION') {
                this.optionsList.appendChild(this.createOptionElement(child, false));
            }
        });
        
        this.container.appendChild(this.trigger);
        this.container.appendChild(this.optionsList);
        
        // Events
        this.trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggle();
        });
    }

    createOptionElement(optionElement, isGrouped) {
        const div = document.createElement('div');
        div.className = 'custom-option';
        if (isGrouped) div.classList.add('grouped');
        if (optionElement.selected) div.classList.add('selected');
        
        if (optionElement.disabled) {
            div.classList.add('disabled');
        } else {
            div.addEventListener('click', (e) => {
                e.stopPropagation();
                this.originalSelect.value = optionElement.value;
                this.originalSelect.dispatchEvent(new Event('change'));
                
                this.trigger.querySelector('span').textContent = optionElement.text;
                this.closeAll();
                
                // Update selected class visually
                Array.from(this.optionsList.querySelectorAll('.custom-option')).forEach(opt => opt.classList.remove('selected'));
                div.classList.add('selected');
            });
        }
        div.textContent = optionElement.text;
        return div;
    }

    toggle() {
        const isOpen = this.container.classList.contains('open');
        this.closeAll();
        if (!isOpen) {
            this.container.classList.add('open');
        }
    }

    closeAll() {
        document.querySelectorAll('.custom-select-container').forEach(c => c.classList.remove('open'));
    }
}

// Global click to close
document.addEventListener('click', () => {
    document.querySelectorAll('.custom-select-container').forEach(c => c.classList.remove('open'));
});

// Helper function to initialize or refresh a CustomSelect
window.refreshCustomSelect = function(element) {
    if(!element) return;
    element._customSelect = new CustomSelect(element);
};

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('select.form-control').forEach(select => {
        window.refreshCustomSelect(select);
    });
});
