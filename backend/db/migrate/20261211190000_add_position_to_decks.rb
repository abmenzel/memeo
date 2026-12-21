class AddPositionToDecks < ActiveRecord::Migration[8.1]
  def up
    add_column :decks, :position, :integer, null: false, default: 0

    # Keep each user's current order, which was by id.
    execute <<~SQL
      UPDATE decks SET position = (
        SELECT COUNT(*) FROM decks AS earlier WHERE earlier.user_id = decks.user_id AND earlier.id < decks.id
      )
    SQL
  end

  def down
    remove_column :decks, :position
  end
end
