# Follows the OWASP Forgot Password Cheat Sheet: the same response whether or not the account exists, and a token
# that expires, works once, and travels in the request body so it stays out of logs.
class PasswordsController < ApplicationController
  allow_unauthenticated_access
  rate_limit to: 5, within: 15.minutes, only: :create, name: "request", with: -> { render_too_many_requests }
  rate_limit to: 10, within: 15.minutes, only: :update, name: "reset", with: -> { render_too_many_requests }

  def create
    unless Rails.configuration.x.email_enabled
      return render json: { message: "Password reset isn't available." }, status: :service_unavailable
    end

    if user = User.find_by(email_address: params.expect(:email_address))
      PasswordsMailer.reset(user).deliver_later
    end

    render json: { message: "If an account exists for that email, we've sent a link to reset the password." },
      status: :accepted
  end

  def update
    user = User.find_by_password_reset_token(params[:token].to_s)
    return render json: { message: "This reset link is invalid or has expired." }, status: :gone unless user

    if user.update(password: params[:password].presence, password_confirmation: params[:password_confirmation].to_s)
      user.sessions.destroy_all
      PasswordsMailer.changed(user).deliver_later
      render json: { message: "Your password has been reset. You can now log in." }
    else
      render json: { message: user.errors.full_messages.to_sentence }, status: :unprocessable_entity
    end
  end
end
