class DecksController < ApplicationController
  before_action :require_authentication
  before_action :set_deck, only: %i[show update destroy]

  def index
    render json: Current.user.decks.order(:position, :id).includes(:cards, :tags), include: [ :cards, :tags ]
  end

  def show
    render json: @deck
  end

  def create
    @deck = Current.user.decks.build(deck_params)

    if @deck.save
      render json: @deck, status: :created
    else
      render json: @deck.errors, status: :unprocessable_entity
    end
  end

  def update
    allowed_ids = Current.user.tags.where(id: params[:tag_ids]).pluck(:id)
    attrs = deck_params.to_h.merge(tag_ids: allowed_ids)

    if @deck.update(attrs)
      render json: @deck
    else
      render json: @deck.errors, status: :unprocessable_entity
    end
  end

  def destroy
    @deck.destroy
  end

  def reorder
    ids = params.expect(deck_ids: []).map(&:to_i)
    decks = Current.user.decks.where(id: ids).index_by(&:id)

    Deck.transaction do
      ids.each_with_index { |id, position| decks[id]&.update_columns(position: position) }
    end

    head :no_content
  end

  private
    def set_deck
      @deck = Current.user.decks.find(params[:id])
    end

    def deck_params
      params.expect(deck: [ :name ])
    end
end
