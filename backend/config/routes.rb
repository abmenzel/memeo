Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html
  scope :api do
    resource :session, only: %i[show create destroy]
    resources :users, only: :create
    resource :password, only: %i[create update]
    resource :features, only: :show

    patch "decks/order", to: "decks#reorder", as: :deck_order
    resources :decks, only: %i[index show create update destroy] do
      resources :cards, only: %i[index show create update destroy]
    end

    resources :tags, only: %i[index create update destroy]
  end

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Render dynamic PWA files from app/views/pwa/* (remember to link manifest in application.html.erb)
  # get "manifest" => "rails/pwa#manifest", as: :pwa_manifest
  # get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker

  # Defines the root path route ("/")
  # root "posts#index"
end
