declare module 'react-date-range' {
  import { Component } from 'react';
  
  export interface Range {
    startDate?: Date;
    endDate?: Date;
    key?: string;
  }
  
  export interface DateRangeProps {
    ranges?: Range[];
    onChange?: (ranges: { selection: Range }) => void;
    months?: number;
    direction?: string;
    moveRangeOnFirstSelection?: boolean;
    editableDateInputs?: boolean;
    minDate?: Date;
    maxDate?: Date;
    [key: string]: any;
  }
  
  export class DateRange extends Component<DateRangeProps> {}
  export class Calendar extends Component<any> {}
  export class DateRangePicker extends Component<any> {}
}