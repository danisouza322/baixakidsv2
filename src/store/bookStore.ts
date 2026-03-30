import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Image } from "@/types"

const MIN_IMAGES = 40
const MAX_IMAGES = 80

interface BookStore {
  images: Image[]
  childName: string
  childAge: number | undefined
  customMessage: string
  addImage: (image: Image) => void
  removeImage: (imageId: string) => void
  reorderImages: (images: Image[]) => void
  setChildName: (name: string) => void
  setChildAge: (age: number | undefined) => void
  setCustomMessage: (msg: string) => void
  clearBook: () => void
  hasImage: (imageId: string) => boolean
  isReady: () => boolean
}

export const useBookStore = create<BookStore>()(
  persist(
    (set, get) => ({
      images: [],
      childName: "",
      childAge: undefined,
      customMessage: "",

      addImage: (image) => {
        const { images } = get()
        if (images.length >= MAX_IMAGES) return
        if (images.find(i => i.id === image.id)) return
        set({ images: [...images, image] })
      },

      removeImage: (imageId) => {
        set({ images: get().images.filter(i => i.id !== imageId) })
      },

      reorderImages: (images) => set({ images }),

      setChildName: (childName) => set({ childName }),
      setChildAge: (childAge) => set({ childAge }),
      setCustomMessage: (customMessage) => set({ customMessage }),

      clearBook: () => set({
        images: [],
        childName: "",
        childAge: undefined,
        customMessage: "",
      }),

      hasImage: (imageId) => !!get().images.find(i => i.id === imageId),

      isReady: () => {
        const { images, childName } = get()
        return images.length >= MIN_IMAGES && childName.trim().length > 0
      },
    }),
    { name: "baixakids-book" }
  )
)
