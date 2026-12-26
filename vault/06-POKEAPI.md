# PokéAPI: qué usamos y qué queda

Sin autenticación, sin límite formal de peticiones, pero la fair-use policy
pide explícitamente **cachear en local todo lo que se descargue** — de ahí la
capa de IndexedDB.

## Endpoints en uso

| Endpoint | Para qué |
|---|---|
| `/pokemon?limit=1025` | Catálogo |
| `/pokemon/{id}` | Detalle: tipos, stats, habilidades, movimientos, sprites, gritos, `past_types` |
| `/pokemon-species/{id}` | Género, entradas de Pokédex, formas, evolución, crianza, captura, flags |
| `/evolution-chain/{id}` | Cadena con métodos |
| `/type/{name}` | Miembros por tipo, y `damage_relations` + `past_damage_relations` para el modo generación |
| `/move/{name}` | Potencia, precisión, PP, `meta`, prioridad |
| `/ability/{name}` | Efecto |
| `location_area_encounters` | Localizaciones |

## GraphQL

`https://graphql.pokeapi.co/v1beta2` — cacheadas en IndexedDB. El host anterior
(`beta.pokeapi.co/graphql/v1beta`) está caído. **Las tablas perdieron el prefijo
`pokemon_v2_`**. Ejemplos:

```graphql
# stats:all:v1 — los 1025 con sus 6 stats, ~505 ms
pokemon(where:{id:{_lte:1025}}, order_by:{id:asc}, limit:2000) {
  id pokemonstats { base_stat stat { name } }
}

# species:flags:v1 — legendarios y singulares (94 en total)
pokemonspecies(where:{id:{_lte:1025}}, order_by:{id:asc}, limit:2000) {
  id is_legendary is_mythical
}

# natures:v2 — las 25, con nombre en español (language_id 7)
nature(order_by:{id:asc}) {
  name
  StatByIncreasedStatId { name }   # sube
  stat { name }                    # baja
  naturenames(where:{language_id:{_eq:7}}) { name }
}
```

## Sprites

Repo `PokeAPI/sprites`, rutas bajo `sprites/pokemon`:

| Ruta | Nota |
|---|---|
| `{id}.png`, `shiny/{id}.png` | Estáticos, cobertura total |
| `other/official-artwork/{id}.png` | Arte oficial, usado en la ficha |
| `versions/generation-v/black-white/animated/` | GIF animados hasta el 649 |
| `other/showdown/{id}.gif` + `shiny/` | Animados de gen VI–IX. **Cobertura incompleta**: el 1025 da 404 |
| `other/home/{id}.png` | Arte de Pokémon HOME. **Sin usar** |
| `versions/generation-i…viii/` | El mismo Pokémon por generación. **Sin usar** |

> **Ojo, esta sección se ha quedado corta.** Desde que se escribió ya se
> usan `/item`, `/berry`, `/pokedex`, `/nature`, `/encounter` y las Pokédex
> regionales. El inventario actualizado y medido está en la sección 4 de
> [`07-REDISENO.md`](07-REDISENO.md).

## Lo que queda por explotar

### Campos que ya descargamos y no leemos

- `pokemon`: `held_items`, `forms`, `game_indices`, `past_abilities`, `past_stats`
- `pokemon-species`: `pokedex_numbers` (números de dex regional — ver
  pendiente nº 2), `color`, `shape`, `evolves_from_species`,
  `has_gender_differences`, `pal_park_encounters`
- `move`: `machines` (número de MT por juego), `stat_changes`, `target`,
  `effect_chance`, `past_values`, `learned_by_pokemon`

### Endpoints sin tocar

| Endpoint | Qué da | Idea |
|---|---|---|
| `/machine` (2372) | MT/MO por juego | «Aprende MT24 Rayo» |
| `/egg-group` | Compatibilidad de cría | Calculadora de crianza |
| `/growth-rate` | Tabla de EXP por nivel | Curvas de experiencia |
| `/encounter-method`, `/location-area` | Encuentros reales por ruta | Base del tracker Nuzlocke |
| `/characteristic`, `/gender`, `/pokeathlon-stat` | Menores | — |

### Ojo con esto

- Los `version_group` que devuelve la API son **32** e incluyen cosas poco
  obvias: `colosseum`, `xd`, `the-isle-of-armor`, `red-green-japan`,
  `legends-za`, `mega-dimension`, `champions`. La app los ordena con
  `VERSION_GROUP_ORDER` y traduce los conocidos.
- Los métodos de aprendizaje **no** son solo 4. Ver `04-DECISIONES.md`.
- `is_legendary` / `is_mythical` **no** marcan Ultraentes ni Paradoja. Es
  correcto: son clasificaciones distintas.
