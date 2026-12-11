import type { RoomTemplate } from '../../types/materialLab'

import livingRoomImage from '../../assets/images/rooms/living-room/base.webp'

import livingRoomFloorMask from '../../assets/images/rooms/living-room/floor-mask.png'

import livingRoomWallMask from '../../assets/images/rooms/living-room/wall-mask.png'

export const roomTemplates: RoomTemplate[] = [
  {
    id: 'living-room-01',

    type: 'living-room',

    name: {
      en: 'Living Room',
      id: 'Ruang Tamu',
    },

    imageUrl: livingRoomImage,

    thumbnailUrl: livingRoomImage,

    surfaces: [
      {
        id: 'floor',

        name: {
          en: 'Floor',
          id: 'Lantai',
        },

        maskUrl: livingRoomFloorMask,

        hotspot: {
          x: 72,
          y: 86,
        },
      },

      {
        id: 'wall',

        name: {
          en: 'Wall',
          id: 'Dinding',
        },

        maskUrl: livingRoomWallMask,

        hotspot: {
          x: 59,
          y: 34,
        },
      },
    ],
  },
]

export function getRoomTemplate(id: string) {
  return roomTemplates.find((room) => room.id === id)
}
