class Card < ApplicationRecord
  # Mirrored in frontend/lib/utils.ts. Checked only when the text grows, so older, longer cards can still be
  # rated and shortened.
  FRONT_MAX_LENGTH = 150
  BACK_MAX_LENGTH = 400

  belongs_to :deck

  validates :front, length: { maximum: FRONT_MAX_LENGTH }, if: -> { grew?(:front) }
  validates :back, length: { maximum: BACK_MAX_LENGTH }, if: -> { grew?(:back) }

  private
    def grew?(attribute)
      self[attribute].to_s.length > attribute_in_database(attribute).to_s.length
    end
end
