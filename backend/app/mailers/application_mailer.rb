class ApplicationMailer < ActionMailer::Base
  default from: -> { ENV.fetch("MAILER_FROM_ADDRESS", "no-reply@localhost") }
  layout "mailer"

  private
    # Built from BASE_URL, never the request's Host header, which an attacker controls (password reset poisoning).
    def app_url(path)
      base = Rails.configuration.x.app_url.presence or raise "BASE_URL must be set to send emails with links"
      "#{base.chomp("/")}#{path}"
    end
end
