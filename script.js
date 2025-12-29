const pokedex = document.getElementById('pokedex-container');
const searchInput = document.getElementById('search');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modal-body');
const loadingText = document.getElementById('loading');
let allPokemon = [];

const typeTranslations = {
    fire: "불꽃", water: "물", grass: "풀", electric: "전기", psychic: "에스퍼",
    ice: "얼음", dragon: "드래곤", fairy: "페어리", normal: "노말", fighting: "격투",
    flying: "비행", poison: "독", ground: "땅", rock: "바위", bug: "벌레", ghost: "고스트", steel: "강철"
};

const fetchPokemon = async () => {
    for (let i = 1; i <= 151; i++) {
        const pokemonUrl = `https://pokeapi.co/api/v2/pokemon/${i}`;
        const speciesUrl = `https://pokeapi.co/api/v2/pokemon-species/${i}`;

        const [pokemonRes, speciesRes] = await Promise.all([
            fetch(pokemonUrl),
            fetch(speciesUrl)
        ]);

        const pokemon = await pokemonRes.json();
        const species = await speciesRes.json();

        // 데이터 가공
        const koreanName = species.names.find(name => name.language.name === 'ko').name;
        const description = species.flavor_text_entries.find(entry => entry.language.name === 'ko').flavor_text.replace(/\f/g, ' ');
        const typeList = pokemon.types.map(t => typeTranslations[t.type.name] || t.type.name);
        
        const pokemonData = {
            id: pokemon.id,
            name: koreanName,
            image: pokemon.sprites.other['official-artwork'].front_default, // 고화질 이미지 사용
            types: typeList.join(', '),
            mainType: typeList[0],
            height: pokemon.height / 10,
            weight: pokemon.weight / 10,
            description: description
        };

        allPokemon.push(pokemonData);
    }
    loadingText.style.display = 'none'; // 로딩 숨김
    displayPokemon(allPokemon);
};

const displayPokemon = (pokemonList) => {
    const pokemonHTML = pokemonList.map(p => `
        <div class="card ${p.mainType}" onclick="showModal(${p.id})">
            <img class="card-image" src="${p.image}" alt="${p.name}" />
            <h2 class="card-title">${p.id}. ${p.name}</h2>
            <p class="card-subtitle">타입: ${p.types}</p>
        </div>
    `).join('');
    pokedex.innerHTML = pokemonHTML;
};

const showModal = (id) => {
    const p = allPokemon.find(pokemon => pokemon.id === id);
    modalBody.innerHTML = `
        <img src="${p.image}" style="width: 180px;" />
        <h2 style="font-size: 2rem; margin: 10px 0;">${p.name}</h2>
        <div class="modal-stats">
            <span><strong>키:</strong> ${p.height}m</span>
            <span><strong>몸무게:</strong> ${p.weight}kg</span>
        </div>
        <p><strong>타입:</strong> ${p.types}</p>
        <p style="margin-top: 20px; line-height: 1.6; text-align: left; background: #f9f9f9; padding: 15px; border-radius: 15px; border-left: 5px solid #3366ff;">
            ${p.description}
        </p>
    `;
    modal.style.display = "block";
};

const closeModal = () => modal.style.display = "none";

window.onclick = (event) => { if (event.target == modal) closeModal(); };

searchInput.addEventListener('input', (e) => {
    const value = e.target.value;
    const filtered = allPokemon.filter(p => p.name.includes(value));
    displayPokemon(filtered);
});

fetchPokemon();