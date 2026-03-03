FactoryBot.define do
  factory :task do
    title { 'Sample task' }
    completed { false }

    trait :completed do
      completed { true }
    end
  end
end
