class ChangeCardRatingToFloat < ActiveRecord::Migration[8.1]
  def up
    change_column :cards, :rating, :float, null: false, default: 0.0
  end

  def down
    change_column :cards, :rating, :integer, null: false, default: 0
  end
end
