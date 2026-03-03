require 'rails_helper'

RSpec.describe Task, type: :model do
  describe 'validations' do
    it { is_expected.to validate_presence_of(:title) }
    it { is_expected.to validate_length_of(:title).is_at_most(500) }
    it { is_expected.to validate_inclusion_of(:completed).in_array([true, false]) }
  end

  describe 'defaults' do
    it 'sets completed to false by default' do
      task = described_class.new(title: 'Test task')
      expect(task.completed).to be(false)
    end
  end

  describe 'factory' do
    it 'creates a valid task' do
      task = build(:task)
      expect(task).to be_valid
    end

    it 'creates a completed task with trait' do
      task = build(:task, :completed)
      expect(task.completed).to be(true)
    end
  end
end
