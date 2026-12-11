class FeaturesController < ApplicationController
  allow_unauthenticated_access

  def show
    render json: { password_reset: Rails.configuration.x.email_enabled }
  end
end
