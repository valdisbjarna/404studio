document.addEventListener('DOMContentLoaded', function () {
	const blocks = document.querySelectorAll('.block');
	const info = document.getElementById('info');

	function showInfo(index) {
			const block = document.querySelector(`.block[data-index="${index}"]`);
			const name = block?.querySelector('.overlay')?.textContent || index;
			info.textContent = `about me`;
	}

	blocks.forEach(b => {
		b.addEventListener('click', () => showInfo(b.dataset.index));
		b.addEventListener('keydown', (e) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				showInfo(b.dataset.index);
			}
		});
	});
});
