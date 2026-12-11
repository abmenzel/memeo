ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"
require_relative "test_helpers/session_test_helper"

module ActiveSupport
  class TestCase
    # Run tests in parallel with specified workers
    parallelize(workers: :number_of_processors)

    # Setup all fixtures in test/fixtures/*.yml for all tests in alphabetical order.
    fixtures :all

    STRONG_PASSWORD = "correct horse battery staple".freeze

    setup do
      Rails.cache.clear
      BreachedPasswords.fetcher = ->(_prefix) { "" }
    end
  end
end
