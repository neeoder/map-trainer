// Which ocean the seas of the map data belong to, after the notes in the CIA World Factbook (edition of 2022). Areas that
// are not in here (bays, small straits) go to the ocean of the neighbour with which they have the longest border.
export const OCEANS = {
  pacificocean: `North Pacific Ocean, South Pacific Ocean, Arafura Sea, Bali Sea, Banda Sea, Bering Sea, Celebes Sea, Coral Sea, East China Sea, Flores Sea,
    Gulf of Alaska, Gulf of Thailand, Gulf of Tonkin, Java Sea, Philippine Sea, Sea of Japan, Sea of Okhotsk, Solomon Sea, South China Sea, Sulu Sea, Tasman Sea, Gulf of California,
    Yellow Sea, Makassar Strait, Molucca Sea, Ceram Sea, Halmahera Sea, Bass Strait, Torres Strait, Gulf of Carpentaria`,
  atlanticocean: `North Atlantic Ocean, South Atlantic Ocean, Baltic Sea, Black Sea, Caribbean Sea, Davis Strait, Denmark Strait, Gulf of Mexico, Labrador Sea, Mediterranean Sea,
    North Sea, Baffin Bay, Hudson Bay, Hudson Strait, James Bay, Foxe Basin, Ungava Bay, English Channel, Bay of Biscay, Irish Sea, Gulf of Guinea, Gulf of Saint Lawrence, Sea of Marmara, Sea of Azov`,
  indianocean: `Indian Ocean, Andaman Sea, Arabian Sea, Laccadive Sea, Bay of Bengal, Great Australian Bight, Gulf of Aden, Gulf of Oman, Mozambique Channel, Persian Gulf, Red Sea, Savu Sea,
    Strait of Malacca, Timor Sea`,
  southernocean: 'Southern Ocean, Amundsen Sea, Bellingshausen Sea, Ross Sea, Weddell Sea, Davis Sea, Drake Passage, Scotia Sea', // of the Scotia Sea the data only has a scrap south of 60°, the rest is part of its South Atlantic
  arcticocean: `Arctic Ocean, Barents Sea, Beaufort Sea, Chukchi Sea, East Siberian Sea, Greenland Sea, Kara Sea, Laptev Sea, Norwegian Sea, The North Western Passages, White Sea, Lincoln Sea`,
};

// Other lists, or other editions of the same one, count these to another ocean. A tap on them is right for both.
export const EITHER = {
  arcticocean: 'Baffin Bay, Hudson Bay, Hudson Strait, James Bay, Foxe Basin, Ungava Bay, Davis Strait, Denmark Strait',
  atlanticocean: 'Norwegian Sea, Greenland Sea, Drake Passage',
  indianocean: 'Arafura Sea, Bali Sea, Banda Sea, Flores Sea, Java Sea, Bass Strait, Torres Strait, Gulf of Carpentaria, Singapore Strait',
  pacificocean: 'Timor Sea, Savu Sea, Strait of Malacca, Drake Passage',
};

/** Not part of any ocean. */
export const NONE = 'Caspian Sea, Garabogaz Bay';
/** Lies on top of another area of the data instead of beside it, so it is left out. */
export const OVER = 'Great Barrier Reef, Luzon Strait';

/** Where the names stand and what the globe turns to: well inside. */
export const MIDDLE = { pacificocean: [-155, 5], atlanticocean: [-35, 10], indianocean: [78, -22], southernocean: [20, -63], arcticocean: [10, 84], balticsea: [19.3, 56.6], straitofmalacca: [99.8, 4] };
