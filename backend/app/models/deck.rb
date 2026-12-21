class Deck < ApplicationRecord
    # Mirrored in frontend/lib/utils.ts. Checked only on change, so older, longer names can still be tagged.
    NAME_MAX_LENGTH = 60

    validates :name, presence: true
    validates :name, length: { maximum: NAME_MAX_LENGTH }, if: :name_changed?
    belongs_to :user
    has_many :cards, dependent: :destroy
    has_and_belongs_to_many :tags

    before_create { self.position = (user.decks.maximum(:position) || -1) + 1 }
end
